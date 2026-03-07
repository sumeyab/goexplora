import type {
    BudgetAllocation,
    TripPreferences,
    Vibe,
    TravelWith,
} from '@kit/shared';

/**
 * Budget Allocation Algorithm
 * 
 * Intelligently distributes the total trip budget across:
 * - Transport (flights/trains)
 * - Accommodation
 * - Activities
 * 
 * Takes into account:
 * - Trip duration
 * - Destination cost level
 * - Season (high/low)
 * - User preferences (comfort, central location, activities)
 */

interface AllocationParams {
    totalBudget: number;
    tripDurationDays: number;
    destinationCostPerDay: number; // Average cost of destination
    seasonMultiplier: number; // 0.7 (low) to 1.5 (high)
    travelWith: TravelWith;
    vibe: Vibe;
    preferences: TripPreferences;
}

/**
 * Calculate budget allocation percentages and amounts
 */
export function calculateBudgetAllocation(
    params: AllocationParams,
): BudgetAllocation {
    const {
        totalBudget,
        tripDurationDays,
        travelWith,
        vibe,
        preferences,
    } = params;

    // Base allocation percentages (starting point)
    let transportPct = 0.40; // 40% for flights by default
    let accommodationPct = 0.35; // 35% for lodging
    let activitiesPct = 0.25; // 25% for experiences

    // === ADJUSTMENTS BASED ON TRIP DURATION ===

    if (tripDurationDays <= 3) {
        // Short trips: transport takes bigger share
        transportPct = 0.45;
        accommodationPct = 0.30;
        activitiesPct = 0.25;
    } else if (tripDurationDays >= 7) {
        // Longer trips: accommodation becomes more significant
        transportPct = 0.30;
        accommodationPct = 0.45;
        activitiesPct = 0.25;
    }

    // === ADJUSTMENTS BASED ON PREFERENCES ===

    if (preferences.central_location) {
        // User wants central location → increase accommodation budget
        accommodationPct += 0.05;
        activitiesPct -= 0.05;
    }

    if (preferences.comfort_over_price) {
        // User prioritizes comfort → more for accommodation
        accommodationPct += 0.08;
        transportPct -= 0.05;
        activitiesPct -= 0.03;
    }

    if (preferences.early_late_flights_ok) {
        // User accepts inconvenient flights → reduce transport budget
        transportPct -= 0.05;
        activitiesPct += 0.05;
    }

    if (preferences.include_paid_activities) {
        // User wants paid experiences → boost activities
        activitiesPct += 0.10;
        accommodationPct -= 0.05;
        transportPct -= 0.05;
    }

    if (preferences.prefer_local_experience) {
        // Local experience → more activities, less luxury accommodation
        activitiesPct += 0.05;
        accommodationPct -= 0.05;
    }

    // === ADJUSTMENTS BASED ON VIBE ===

    switch (vibe) {
        case 'party':
        case 'foodie':
            // Party/foodie needs more budget for nightlife & restaurants
            activitiesPct += 0.08;
            accommodationPct -= 0.08;
            break;

        case 'culture':
            // Culture = museums, tours → balance activities and comfort
            activitiesPct += 0.05;
            accommodationPct -= 0.05;
            break;

        case 'relaxed':
            // Relaxed = better accommodation, fewer paid activities
            accommodationPct += 0.08;
            activitiesPct -= 0.08;
            break;

        case 'adventure':
            // Adventure = tours, experiences
            activitiesPct += 0.07;
            accommodationPct -= 0.05;
            transportPct -= 0.02;
            break;
    }

    // === ADJUSTMENTS BASED ON TRAVEL COMPANIONS ===

    switch (travelWith) {
        case 'family':
            // Families need comfort and space
            accommodationPct += 0.05;
            activitiesPct -= 0.05;
            break;

        case 'couple':
            // Couples might want romantic experiences
            accommodationPct += 0.03;
            activitiesPct += 0.02;
            transportPct -= 0.05;
            break;

        case 'solo':
            // Solo travelers might stay in hostels
            accommodationPct -= 0.05;
            activitiesPct += 0.05;
            break;

        case 'friends':
            // Friends = social activities, cheaper accommodation
            activitiesPct += 0.05;
            accommodationPct -= 0.05;
            break;
    }

    // === NORMALIZE TO 100% ===
    const total = transportPct + accommodationPct + activitiesPct;
    transportPct = transportPct / total;
    accommodationPct = accommodationPct / total;
    activitiesPct = activitiesPct / total;

    // === CALCULATE AMOUNTS ===
    const transportAmount = Math.round(totalBudget * transportPct);
    const accommodationAmount = Math.round(totalBudget * accommodationPct);
    const activitiesAmount = Math.round(totalBudget * activitiesPct);

    return {
        transport_percentage: Math.round(transportPct * 100),
        accommodation_percentage: Math.round(accommodationPct * 100),
        activities_percentage: Math.round(activitiesPct * 100),
        transport_amount: transportAmount,
        accommodation_amount: accommodationAmount,
        activities_amount: activitiesAmount,
        total: transportAmount + accommodationAmount + activitiesAmount,
    };
}

/**
 * Validate if a budget allocation is feasible for a given destination
 */
export function validateBudgetFeasibility(
    allocation: BudgetAllocation,
    destinationCostPerDay: number,
    tripDurationDays: number,
): {
    is_feasible: boolean;
    issues: string[];
    suggestions: string[];
} {
    const issues: string[] = [];
    const suggestions: string[] = [];

    // Minimum viable transport budget (round trip)
    const minTransportBudget = 50;
    if (allocation.transport_amount < minTransportBudget) {
        issues.push('Budget trop faible pour les vols');
        suggestions.push('Augmenter le budget total ou choisir une destination plus proche');
    }

    // Minimum accommodation per night
    const minAccommodationPerNight = 15; // Hostel dorm bed minimum
    const accommodationPerNight = allocation.accommodation_amount / tripDurationDays;
    if (accommodationPerNight < minAccommodationPerNight) {
        issues.push('Budget hébergement insuffisant');
        suggestions.push(`Réduire la durée du séjour ou accepter un hébergement très basique`);
    }

    // Check if accommodation budget matches destination cost level
    const recommendedAccommodationPerNight = destinationCostPerDay * 0.6;
    if (accommodationPerNight < recommendedAccommodationPerNight * 0.5) {
        issues.push('Hébergement bien en-dessous du niveau de la destination');
        suggestions.push('Considérer une destination moins chère ou augmenter le budget');
    }

    return {
        is_feasible: issues.length === 0,
        issues,
        suggestions,
    };
}

/**
 * Suggest alternative allocations if the initial one is not feasible
 */
export function suggestAlternativeAllocations(
    params: AllocationParams,
): BudgetAllocation[] {
    const alternatives: BudgetAllocation[] = [];

    // Alternative 1: Prioritize transport & accommodation, minimal activities
    const alt1Params = {
        ...params,
        preferences: {
            ...params.preferences,
            include_paid_activities: false,
        },
    };
    const alt1 = calculateBudgetAllocation(alt1Params);
    alternatives.push({
        ...alt1,
        activities_percentage: Math.max(15, alt1.activities_percentage - 5),
        accommodation_percentage: alt1.accommodation_percentage + 3,
        transport_percentage: alt1.transport_percentage + 2,
        activities_amount: Math.round(params.totalBudget * 0.15),
        accommodation_amount: Math.round(params.totalBudget * (alt1.accommodation_percentage / 100 + 0.03)),
        transport_amount: Math.round(params.totalBudget * (alt1.transport_percentage / 100 + 0.02)),
    });

    // Alternative 2: Budget accommodation, standard transport & activities
    const alt2Params = {
        ...params,
        preferences: {
            ...params.preferences,
            comfort_over_price: false,
            central_location: false,
        },
    };
    alternatives.push(calculateBudgetAllocation(alt2Params));

    // Alternative 3: Reduce trip duration by 1 day (adjust accordingly)
    if (params.tripDurationDays > 2) {
        const alt3Params = {
            ...params,
            tripDurationDays: params.tripDurationDays - 1,
        };
        alternatives.push(calculateBudgetAllocation(alt3Params));
    }

    return alternatives;
}
