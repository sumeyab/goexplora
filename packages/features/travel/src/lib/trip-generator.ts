import type {
    Activity,
    BudgetAllocation,
    Destination,
    FlightData,
    AccommodationData,
    TravelWith,
    Vibe,
    TripPreferences,
    NeighborhoodScore,
} from '@kit/shared';

import { calculateBudgetAllocation } from './budget-allocator';
import {
    detectBlockers,
    generateCompromises,
    handleCompromiseWorkflow,
} from './compromise-engine';
import { scoreNeighborhood } from './neighborhood-scorer';

import { MOCK_DESTINATIONS, getDestinationByCode, getAffordableDestinations } from '../mock-data/destinations';
import { searchRealFlights, searchRealHotels } from './amadeus';
import { generateMockFlights } from '../mock-data/flights';
import { rankDestinationsWithAI, AIRankingResult } from './ai-ranker';
import {
    generateMockAccommodations,
    getBestRatedWithinBudget,
} from '../mock-data/accommodations';
import { getRecommendedActivities } from '../mock-data/activities';

/**
 * Trip Generator
 * 
 * Main engine that combines flights, accommodations, and activities
 * into complete trip packages optimized for budget and preferences.
 */

export interface TripGeneratorParams {
    budget: number;
    originCity?: string; // Origin city code (e.g., 'PAR', 'LON')
    startDate: Date;
    endDate: Date;
    destinationCode?: string; // Optional, if not provided suggests destinations
    travelWith: TravelWith;
    vibe: Vibe;
    accommodationTypes?: string[]; // e.g. ['hotel', 'hostel'] — empty means all
    priorities?: {
        top_priority?: 'accommodation' | 'location' | 'flight_price' | 'activities';
        prefer_direct_flights?: boolean;
    };
    preferences: TripPreferences;
}

export interface ScoreExplanation {
    neighborhood: { score: number; label: string };
    flight: { score: number; label: string };
    accommodation: { score: number; label: string };
    activities: { score: number; label: string };
    budget: { score: number; label: string };
    ai?: { score: number; label: string; justification: string };
    summary: string;
}

export interface GeneratedTripCombo {
    destination: Destination;
    flight: FlightData;
    accommodation: AccommodationData;
    activities: Activity[];
    neighborhood_score: NeighborhoodScore;
    budget_breakdown: BudgetAllocation;
    arrival_time: string;
    departure_time: string;
    hours_on_destination: number;
    total_cost: number;
    match_score: number; // Overall match score 0-100
    score_explanation: ScoreExplanation;
}

export interface TripGenerationResult {
    combos: GeneratedTripCombo[];
    requires_compromise: boolean;
    compromise_options?: Array<{
        id: string;
        type: string;
        title: string;
        description: string;
        impact: string;
        savings?: number;
    }>;
}

/**
 * Main trip generation function
 */
export async function generateTripCombos(
    params: TripGeneratorParams,
): Promise<TripGenerationResult> {
    const { budget, originCity = 'LON', startDate, endDate, destinationCode, travelWith, vibe, accommodationTypes = [], priorities = {}, preferences } =
        params;

    // Calculate trip duration
    const tripDurationDays = Math.ceil(
        (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24),
    );

    // Determine destination(s)
    const destinations = destinationCode
        ? [getDestinationByCode(destinationCode)].filter(Boolean)
        : getAffordableDestinations(budget / tripDurationDays, tripDurationDays).slice(
            0,
            3,
        );

    if (destinations.length === 0) {
        // No affordable destinations - return compromise options
        return {
            combos: [],
            requires_compromise: true,
            compromise_options: [
                {
                    id: 'reduce_duration',
                    type: 'reduce_duration',
                    title: 'Réduire la durée du séjour',
                    description: `Passer à ${Math.max(2, tripDurationDays - 1)} jours`,
                    impact: 'Budget libéré pour une meilleure destination',
                    savings: Math.round(budget * 0.2),
                },
                {
                    id: 'increase_budget',
                    type: 'increase_budget',
                    title: 'Augmenter le budget',
                    description: `Budget minimum recommandé : ~${Math.round(tripDurationDays * 80)}€ pour ${tripDurationDays} jours`,
                    impact: 'Accès à plus de destinations',
                },
            ],
        };
    }

    // --------------------------------------------------------------------
    // GET AI RANKINGS FOR THESE DESTINATIONS (Web Search Grounding)
    // --------------------------------------------------------------------
    const month = startDate.toLocaleString('fr-FR', { month: 'long', year: 'numeric' });
    let aiRankings: AIRankingResult[] = [];
    try {
        aiRankings = await rankDestinationsWithAI({
            destinations: destinations as Destination[],
            vibe,
            preferences,
            month
        });
    } catch(e) {
        console.error('[Trip Generator] AI Ranking failed, continuing without AI boosting');
    }

    const allCombos: GeneratedTripCombo[] = [];
    let collectedCompromises: Array<{
        id: string; type: string; title: string;
        description: string; impact: string; savings?: number;
    }> = [];

    // Generate combos for each destination
    for (const destination of destinations as Destination[]) {
        // Get season multiplier
        const month = startDate.getMonth() + 1;
        const seasonMultiplier = getSeasonMultiplier(destination, month);

        // Calculate budget allocation
        const allocation = calculateBudgetAllocation({
            totalBudget: budget,
            tripDurationDays,
            destinationCostPerDay: destination.average_cost_per_day,
            seasonMultiplier,
            travelWith,
            vibe,
            preferences,
        });

        // Check for blockers — but DON'T return early, just skip this destination
        const compromiseCheck = handleCompromiseWorkflow(
            {
                totalBudget: budget,
                tripDurationDays,
                destinationCostPerDay: destination.average_cost_per_day,
                seasonMultiplier,
                travelWith,
                vibe,
                preferences,
                destinationName: destination.name,
            },
            20, // Min flight cost lowered to allow cheap Ryanair/EasyJet deals
            15, // Min accommodation per night
        );

        if (compromiseCheck.needs_compromise) {
            // Collect compromises but continue trying other destinations
            if (compromiseCheck.compromise_options) {
                collectedCompromises = compromiseCheck.compromise_options.map((c) => ({
                    id: c.id,
                    type: c.type,
                    title: c.title,
                    description: c.description,
                    impact: c.impact,
                    savings: c.savings,
                }));
            }
            continue; // Try the next destination instead of returning
        }

        // --------------------------------------------------------------------
        // FETCH REAL FLIGHTS FROM AMADEUS (with fallback)
        // --------------------------------------------------------------------
        const startDateStr = startDate.toISOString().split('T')[0];
        const endDateStr = endDate.toISOString().split('T')[0];
        
        // Only request flights if we have budget for them (lowered to 20 to catch Ryanair deals)
        if (allocation.transport_amount < 20) continue;

        let flights: FlightData[] = [];
        try {
            flights = await searchRealFlights({
                originLocationCode: originCity,
                destinationLocationCode: destination.city_code,
                departureDate: startDateStr as string,
                returnDate: endDateStr as string,
                adults: travelWith === 'solo' ? 1 : travelWith === 'couple' ? 2 : travelWith === 'family' ? 4 : 3,
                maxPrice: allocation.transport_amount,
                maxResults: 5
            });
        } catch (error) {
            console.error('[Trip Generator] Amadeus search failed, falling back to mocks:', error);
        }

        // Fallback to mocks if Amadeus returned zero results or threw an error
        if (!flights || flights.length === 0) {
            console.log(`[Trip Generator] No real flights found for ${destination.city_code} under ${allocation.transport_amount}€, using fallback mock data.`);
            const mockFlights = generateMockFlights({
                from: originCity,
                to: destination.city_code,
                departureDate: startDate,
                returnDate: endDate,
            });
            flights = mockFlights.filter(f => f.price <= allocation.transport_amount);
        }

        if (flights.length === 0) continue;

        // Get best flights (cheapest and mid-range)
        const sortedFlights = [...flights].sort((a, b) => a.price - b.price);
        const selectedFlights = [
            sortedFlights[0], // Cheapest
            sortedFlights[Math.floor(sortedFlights.length / 2)], // Mid-range
        ]
            .filter((f): f is FlightData => f !== undefined) // Remove undefined
            .filter((f, i, arr) => arr.indexOf(f) === i); // Remove duplicates

        // For each flight, find accommodations
        for (const flight of selectedFlights) {
            const remainingBudget = budget - flight.price;
            const accommodationBudgetTotal = Math.min(
                allocation.accommodation_amount,
                remainingBudget - 50, // Reserve at least 50€ for activities
            );
            const accommodationBudgetPerNight =
                accommodationBudgetTotal / tripDurationDays;

            // Generate accommodations — filter strictly by selected types
            const allowAllTypes = accommodationTypes.length === 0 || accommodationTypes.length >= 3;
            const preferredType = allowAllTypes
                ? undefined
                : (accommodationTypes[0] as 'hotel' | 'hostel' | 'airbnb' | undefined);

            // --------------------------------------------------------------------
            // FETCH REAL HOTELS FROM AMADEUS (with fallback)
            // --------------------------------------------------------------------
            let accommodations: import('@kit/shared').AccommodationData[] = [];
            
            try {
                // Determine number of adults
                const adultsCount = travelWith === 'solo' ? 1 
                                : travelWith === 'couple' ? 2 
                                : travelWith === 'family' ? 3 
                                : 2; // friends defaults to 2 minimum

                accommodations = await searchRealHotels({
                    cityCode: destination.city_code,
                    checkInDate: startDateStr as string,
                    checkOutDate: endDateStr as string,
                    adults: adultsCount,
                    maxPricePerNight: accommodationBudgetPerNight
                });
            } catch (error) {
                console.error(`[Trip Generator] Amadeus Hotel search failed for ${destination.city_code}, falling back to mocks.`);
            }

            // Fallback
            if (!accommodations || accommodations.length === 0) {
                accommodations = generateMockAccommodations({
                    destinationCode: destination.city_code,
                    checkIn: startDate,
                    checkOut: endDate,
                    maxPricePerNight: accommodationBudgetPerNight,
                    preferredType,
                    allowedTypes: allowAllTypes ? undefined : accommodationTypes,
                });
            }

            if (accommodations.length === 0) continue;

            // Get best accommodation within budget
            const bestAccommodation = getBestRatedWithinBudget(
                accommodations,
                accommodationBudgetTotal,
            );

            if (!bestAccommodation) continue;

            // Calculate remaining budget for activities
            const activityBudget = Math.max(
                0,
                budget - flight.price - bestAccommodation.total_price,
            );

            // Select activities
            const includePaid = preferences.include_paid_activities !== false;
            const activities = getRecommendedActivities(
                destination.city_code,
                vibe,
                activityBudget,
                includePaid,
            );

            // Score neighborhood
            const neighborhoodData = destination.popular_neighborhoods.find(
                (n) => n.name === bestAccommodation.neighborhood,
            );

            const neighborhoodScore = neighborhoodData
                ? scoreNeighborhood({
                    neighborhood: neighborhoodData,
                    userVibe: vibe,
                    travelWith,
                    accommodationBudgetPerNight,
                })
                : {
                    vibe: 'lively' as const,
                    match_score: 50,
                    recommendation: 'Quartier central',
                    icon: '📍',
                };

            // Calculate time on destination
            const arrivalTime = new Date(flight.outbound.arrival_time);
            const departureTime = new Date(flight.return.departure_time);
            const hoursOnDestination =
                (departureTime.getTime() - arrivalTime.getTime()) / (1000 * 60 * 60);

            // Get AI ranking for this destination
            const aiData = aiRankings.find(r => r.destinationCode === destination.city_code);

            // Calculate match score with explanation
            const totalActivityCost = activities.reduce((sum, a) => sum + a.price, 0);
            const totalCost = flight.price + bestAccommodation.total_price + totalActivityCost;

            const { score: matchScore, explanation: scoreExplanation } = calculateMatchScore({
                neighborhoodScore: neighborhoodScore.match_score,
                flightPrice: flight.price,
                flightBudget: allocation.transport_amount,
                accommodationRating: bestAccommodation.rating,
                activitiesCount: activities.length,
                budgetUtilization: totalCost / budget,
                hasLayovers: flight.has_layovers,
                priorities,
                aiRanking: aiData
            });

            // Create combo
            const combo: GeneratedTripCombo = {
                destination,
                flight,
                accommodation: bestAccommodation,
                activities,
                neighborhood_score: neighborhoodScore,
                budget_breakdown: allocation,
                arrival_time: flight.outbound.arrival_time,
                departure_time: flight.return.departure_time,
                hours_on_destination: hoursOnDestination,
                total_cost: totalCost,
                match_score: matchScore,
                score_explanation: scoreExplanation,
            };

            allCombos.push(combo);
        }
    }

    // Sort by match score and return top 3
    const topCombos = allCombos
        .sort((a, b) => b.match_score - a.match_score)
        .slice(0, 3);

    // If no combos found, return collected compromises with specific guidance
    if (topCombos.length === 0) {
        const specificCompromises = collectedCompromises.length > 0
            ? collectedCompromises
            : [
                {
                    id: 'increase_budget',
                    type: 'increase_budget',
                    title: 'Augmenter le budget',
                    description: `Budget minimum recommandé : ~${Math.round(tripDurationDays * 100)}€ pour ${tripDurationDays} jours`,
                    impact: 'Accès à plus de destinations et de meilleurs logements',
                },
                {
                    id: 'reduce_duration',
                    type: 'reduce_duration',
                    title: 'Réduire la durée du séjour',
                    description: `Passer de ${tripDurationDays} à ${Math.max(2, tripDurationDays - 1)} jours libère du budget par jour`,
                    impact: 'Plus de budget quotidien pour le logement et les activités',
                    savings: Math.round(budget * 0.15),
                },
                {
                    id: 'flexible_dates',
                    type: 'adjust_dates',
                    title: 'Choisir des dates en basse saison',
                    description: 'Les mois de novembre à mars offrent les meilleurs tarifs',
                    impact: 'Économie de 20-30% sur les vols et hébergements',
                    savings: Math.round(budget * 0.25),
                },
            ];

        return {
            combos: [],
            requires_compromise: true,
            compromise_options: specificCompromises,
        };
    }

    return {
        combos: topCombos,
        requires_compromise: false,
    };
}

/**
 * Get season multiplier for a destination at a given month
 */
function getSeasonMultiplier(destination: Destination, month: number): number {
    const { best_months, season_multiplier } = destination;

    if (best_months.includes(month)) {
        return season_multiplier.medium;
    }

    // Summer months (June-August) are typically high season
    if (month >= 6 && month <= 8) {
        return season_multiplier.high;
    }

    // Otherwise low season
    return season_multiplier.low;
}

/**
 * Calculate overall match score for a combo — returns score + human-readable explanation
 */
function calculateMatchScore(params: {
    neighborhoodScore: number;
    flightPrice: number;
    flightBudget: number;
    accommodationRating: number;
    activitiesCount: number;
    budgetUtilization: number;
    hasLayovers?: boolean;
    priorities?: {
        top_priority?: 'accommodation' | 'location' | 'flight_price' | 'activities';
        prefer_direct_flights?: boolean;
    };
    aiRanking?: import('./ai-ranker').AIRankingResult;
}): { score: number; explanation: ScoreExplanation } {
    const {
        neighborhoodScore,
        flightPrice,
        flightBudget,
        accommodationRating,
        activitiesCount,
        budgetUtilization,
        hasLayovers = false,
        priorities = {},
        aiRanking,
    } = params;

    // ── Dynamic weights based on user priorities ──────────
    const topPriority = priorities.top_priority || 'accommodation';
    let wNeighborhood = 0.15;
    let wFlight = 0.15;
    let wAccommodation = 0.25;
    let wActivities = 0.15;
    let wBudget = 0.10;
    let wAI = 0.20; // AI Ranking has a high weight in the final score
    // Remaining 10% to distribute
    const boost = 0.15;
    switch (topPriority) {
        case 'accommodation':
            wAccommodation += boost;
            wNeighborhood -= boost / 3;
            wFlight -= boost / 3;
            wActivities -= boost / 3;
            break;
        case 'location':
            wNeighborhood += boost;
            wAccommodation -= boost / 3;
            wFlight -= boost / 3;
            wActivities -= boost / 3;
            break;
        case 'flight_price':
            wFlight += boost;
            wAccommodation -= boost / 3;
            wNeighborhood -= boost / 3;
            wActivities -= boost / 3;
            break;
        case 'activities':
            wActivities += boost;
            wAccommodation -= boost / 3;
            wNeighborhood -= boost / 3;
            wFlight -= boost / 3;
            break;
    }

    // ── Neighborhood match ────────────────────────────
    const neighborhoodComponent = neighborhoodScore * wNeighborhood;
    const neighborhoodLabel =
        neighborhoodScore >= 80 ? 'Quartier très adapté'
            : neighborhoodScore >= 60 ? 'Quartier adapté'
                : neighborhoodScore >= 40 ? 'Quartier correct'
                    : 'Quartier peu adapté';

    // ── Flight value — reward flights WITHIN budget ──
    const flightRatio = flightBudget > 0 ? flightPrice / flightBudget : 1;
    let flightValueScore =
        flightRatio <= 0.6 ? 100
            : flightRatio <= 0.8 ? 90
                : flightRatio <= 1.0 ? 75
                    : Math.max(0, 50 - (flightRatio - 1) * 100);

    // Penalize layovers if user prefers direct flights
    if (priorities.prefer_direct_flights && hasLayovers) {
        flightValueScore = Math.max(0, flightValueScore - 30);
    }

    const flightComponent = flightValueScore * wFlight;
    const flightLabel =
        flightValueScore >= 90 ? 'Vol très bon marché'
            : flightValueScore >= 70 ? 'Vol dans le budget'
                : flightValueScore >= 40 ? 'Vol un peu cher'
                    : 'Vol au-dessus du budget';

    // ── Accommodation quality ─────────────────────────
    const accommodationScore = (accommodationRating / 5) * 100;
    const accommodationComponent = accommodationScore * wAccommodation;
    const accommodationLabel =
        accommodationRating >= 4.5 ? 'Hébergement excellent'
            : accommodationRating >= 4.0 ? 'Hébergement très bien noté'
                : accommodationRating >= 3.5 ? 'Hébergement correct'
                    : 'Hébergement basique';

    // ── Activities — more activities is better ────────
    const activityScore = Math.min(100, (activitiesCount / 4) * 100);
    const activityComponent = activityScore * wActivities;
    const activityLabel =
        activitiesCount >= 4 ? `${activitiesCount} activités incluses`
            : activitiesCount >= 2 ? `${activitiesCount} activités`
                : activitiesCount === 1 ? '1 activité'
                    : 'Aucune activité payante';

    // ── Budget utilisation — prefer 70-100% of budget ─
    const utilizationScore =
        budgetUtilization >= 0.70 && budgetUtilization <= 1.0 ? 100
            : budgetUtilization > 1.0 ? Math.max(0, 100 - (budgetUtilization - 1) * 300)
                : Math.max(40, budgetUtilization / 0.70 * 100);
    const budgetComponent = utilizationScore * wBudget;
    const budgetLabel =
        budgetUtilization > 1.0 ? 'Dépasse le budget'
            : budgetUtilization >= 0.85 ? 'Budget bien utilisé'
                : budgetUtilization >= 0.70 ? 'Marge budgétaire confortable'
                    : 'Beaucoup de budget restant';

    // ── AI Ranking Component ──────────────────────────
    const aiScoreVal = aiRanking ? aiRanking.aiScore : 75;
    const aiComponent = aiScoreVal * wAI;
    const aiLabel = aiScoreVal >= 85 ? 'Recommandé par l\'IA' 
                  : aiScoreVal >= 60 ? 'Approuvé par l\'IA' 
                  : 'Choix alternatif';

    const totalScore = Math.round(
        Math.min(100, Math.max(0,
            neighborhoodComponent + flightComponent + accommodationComponent + activityComponent + budgetComponent + aiComponent,
        )),
    );

    const summary =
        totalScore >= 85 ? 'Excellente correspondance avec vos critères !'
            : totalScore >= 70 ? 'Bonne option pour votre voyage'
                : totalScore >= 55 ? 'Option correcte avec quelques compromis'
                    : 'Option alternative, moins idéale';

    return {
        score: totalScore,
        explanation: {
            neighborhood: { score: Math.round(neighborhoodScore), label: neighborhoodLabel },
            flight: { score: Math.round(flightValueScore), label: flightLabel },
            accommodation: { score: Math.round(accommodationScore), label: accommodationLabel },
            activities: { score: Math.round(activityScore), label: activityLabel },
            budget: { score: Math.round(utilizationScore), label: budgetLabel },
            ai: aiRanking ? { score: aiRanking.aiScore, label: aiLabel, justification: aiRanking.aiJustification } : undefined,
            summary,
        },
    };
}

/**
 * Get suggested destinations when none specified
 */
export function getSuggestedDestinations(
    budget: number,
    tripDurationDays: number,
): Destination[] {
    return getAffordableDestinations(budget / tripDurationDays, tripDurationDays);
}
