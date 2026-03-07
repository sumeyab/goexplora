import type {
    CompromiseOption,
    BudgetAllocation,
    TravelWith,
    Vibe,
    TripPreferences,
} from '@kit/shared';
import { calculateBudgetAllocation } from './budget-allocator';

/**
 * Compromise Engine
 * 
 * CRITICAL: The system must NEVER return "no results found"
 * If the initial budget/preferences don't work, this engine:
 * 1. Detects blockers
 * 2. Generates compromise options
 * 3. Presents yes/no choices to the user
 * 4. Regenerates a plan based on accepted compromises
 */

interface TripConstraints {
    totalBudget: number;
    tripDurationDays: number;
    destinationCostPerDay: number;
    seasonMultiplier: number;
    travelWith: TravelWith;
    vibe: Vibe;
    preferences: TripPreferences;
    destinationName?: string;
}

interface BlockerDetection {
    has_blocker: boolean;
    blocker_type: 'budget' | 'duration' | 'destination' | 'preferences' | 'none';
    blocker_message: string;
}

/**
 * Detect if there's a blocker preventing a viable trip plan
 */
export function detectBlockers(
    constraints: TripConstraints,
    minFlightCost: number,
    minAccommodationPerNight: number,
): BlockerDetection {
    const { totalBudget, tripDurationDays, destinationCostPerDay } = constraints;

    // Calculate minimum viable budget
    const minTotalCost =
        minFlightCost +
        minAccommodationPerNight * tripDurationDays +
        20; // Minimum for activities

    if (totalBudget < minTotalCost) {
        return {
            has_blocker: true,
            blocker_type: 'budget',
            blocker_message: `Avec ${totalBudget}€ pour ${tripDurationDays} jours, le budget est trop serré pour cette destination.`,
        };
    }

    // Check if accommodation budget per night is realistic
    const allocation = calculateBudgetAllocation({
        totalBudget: constraints.totalBudget,
        tripDurationDays: constraints.tripDurationDays,
        destinationCostPerDay: constraints.destinationCostPerDay,
        seasonMultiplier: constraints.seasonMultiplier,
        travelWith: constraints.travelWith,
        vibe: constraints.vibe,
        preferences: constraints.preferences,
    });

    const accommodationPerNight =
        allocation.accommodation_amount / tripDurationDays;

    if (
        accommodationPerNight < destinationCostPerDay * 0.3 &&
        constraints.preferences.comfort_over_price
    ) {
        return {
            has_blocker: true,
            blocker_type: 'preferences',
            blocker_message:
                'Le budget ne permet pas un hébergement confortable avec ces préférences.',
        };
    }

    if (allocation.transport_amount < minFlightCost * 0.8) {
        return {
            has_blocker: true,
            blocker_type: 'destination',
            blocker_message:
                'Le budget transport est insuffisant pour cette destination.',
        };
    }

    return {
        has_blocker: false,
        blocker_type: 'none',
        blocker_message: '',
    };
}

/**
 * Generate compromise options when blockers are detected
 */
export function generateCompromises(
    constraints: TripConstraints,
    blocker: BlockerDetection,
): CompromiseOption[] {
    const compromises: CompromiseOption[] = [];

    // === COMPROMISE 1: Reduce trip duration ===
    if (constraints.tripDurationDays > 2) {
        const newDuration = constraints.tripDurationDays - 1;
        const newAllocation = calculateBudgetAllocation({
            ...constraints,
            tripDurationDays: newDuration,
        });

        compromises.push({
            id: 'reduce_duration',
            type: 'reduce_duration',
            title: `Raccourcir le séjour d'une nuit`,
            description: `Passer de ${constraints.tripDurationDays} à ${newDuration} jours`,
            impact: `Tu auras ${newDuration} jours au lieu de ${constraints.tripDurationDays}, mais plus de budget pour le logement et les activités par jour`,
            savings: Math.round(
                constraints.destinationCostPerDay * constraints.seasonMultiplier,
            ),
            new_budget_allocation: newAllocation,
        });
    }

    // === COMPROMISE 2: Accept less comfortable accommodation ===
    if (constraints.preferences.comfort_over_price) {
        const newPreferences: TripPreferences = {
            ...constraints.preferences,
            comfort_over_price: false,
            central_location: constraints.preferences.central_location, // Keep if user wants it
        };

        const newAllocation = calculateBudgetAllocation({
            ...constraints,
            preferences: newPreferences,
        });

        compromises.push({
            id: 'downgrade_accommodation',
            type: 'change_accommodation',
            title: 'Accepter un hébergement plus basique',
            description: 'Hostel ou hôtel 2-3 étoiles au lieu de 4 étoiles',
            impact:
                'Plus de budget disponible pour les vols et activités, hébergement correct mais sans luxe',
            savings: Math.round(constraints.totalBudget * 0.08),
            new_budget_allocation: newAllocation,
        });
    }

    // === COMPROMISE 3: Accept non-central location ===
    if (constraints.preferences.central_location) {
        const newPreferences: TripPreferences = {
            ...constraints.preferences,
            central_location: false,
        };

        const newAllocation = calculateBudgetAllocation({
            ...constraints,
            preferences: newPreferences,
        });

        compromises.push({
            id: 'non_central_location',
            type: 'change_accommodation',
            title: 'Accepter un logement moins central',
            description: 'Quartier résidentiel avec bon accès transports',
            impact:
                '10-15min de plus en transport, mais budget libéré pour de meilleures expériences',
            savings: Math.round(constraints.totalBudget * 0.06),
            new_budget_allocation: newAllocation,
        });
    }

    // === COMPROMISE 4: Accept less convenient flights ===
    if (!constraints.preferences.early_late_flights_ok) {
        const newPreferences: TripPreferences = {
            ...constraints.preferences,
            early_late_flights_ok: true,
        };

        const newAllocation = calculateBudgetAllocation({
            ...constraints,
            preferences: newPreferences,
        });

        compromises.push({
            id: 'flexible_flights',
            type: 'adjust_flights',
            title: 'Accepter des vols tôt le matin ou tard le soir',
            description: 'Vols moins chers mais horaires moins pratiques',
            impact:
                'Économie sur les vols (30-40€), mais départ/retour à des horaires moins confortables',
            savings: 35,
            new_budget_allocation: newAllocation,
        });
    }

    // === COMPROMISE 5: Reduce paid activities ===
    if (constraints.preferences.include_paid_activities) {
        const newPreferences: TripPreferences = {
            ...constraints.preferences,
            include_paid_activities: false,
        };

        const newAllocation = calculateBudgetAllocation({
            ...constraints,
            preferences: newPreferences,
        });

        compromises.push({
            id: 'reduce_activities',
            type: 'reduce_activities',
            title: 'Privilégier les activités gratuites',
            description: 'Moins de musées/tours payants, plus de balades et découvertes gratuites',
            impact:
                'Budget libéré pour le logement et les vols, découverte plus locale et authentique',
            savings: Math.round(constraints.totalBudget * 0.10),
            new_budget_allocation: newAllocation,
        });
    }

    // === COMPROMISE 6: Alternative destination (if specific destination chosen) ===
    if (constraints.destinationName) {
        compromises.push({
            id: 'alternative_destination',
            type: 'change_destination',
            title: 'Voir une destination alternative',
            description: `Une ville similaire mais plus abordable que ${constraints.destinationName}`,
            impact:
                'Même type d\'ambiance et d\'expérience, mais mieux adapté à ton budget',
            savings: Math.round(constraints.totalBudget * 0.15),
        });
    }

    return compromises;
}

/**
 * Apply accepted compromises and recalculate budget allocation
 */
export function applyCompromises(
    originalConstraints: TripConstraints,
    acceptedCompromiseIds: string[],
): {
    updated_constraints: TripConstraints;
    updated_allocation: BudgetAllocation;
} {
    let constraints = { ...originalConstraints };
    const updatedPreferences: TripPreferences = { ...constraints.preferences };

    for (const compromiseId of acceptedCompromiseIds) {
        switch (compromiseId) {
            case 'reduce_duration':
                constraints.tripDurationDays = Math.max(2, constraints.tripDurationDays - 1);
                break;

            case 'downgrade_accommodation':
                updatedPreferences.comfort_over_price = false;
                break;

            case 'non_central_location':
                updatedPreferences.central_location = false;
                break;

            case 'flexible_flights':
                updatedPreferences.early_late_flights_ok = true;
                break;

            case 'reduce_activities':
                updatedPreferences.include_paid_activities = false;
                break;

            case 'alternative_destination':
                // This would be handled separately by suggesting alternative destinations
                break;
        }
    }

    constraints.preferences = updatedPreferences;

    const updatedAllocation = calculateBudgetAllocation({
        totalBudget: constraints.totalBudget,
        tripDurationDays: constraints.tripDurationDays,
        destinationCostPerDay: constraints.destinationCostPerDay,
        seasonMultiplier: constraints.seasonMultiplier,
        travelWith: constraints.travelWith,
        vibe: constraints.vibe,
        preferences: updatedPreferences,
    });

    return {
        updated_constraints: constraints,
        updated_allocation: updatedAllocation,
    };
}

/**
 * Main compromise workflow
 */
export function handleCompromiseWorkflow(
    constraints: TripConstraints,
    minFlightCost: number,
    minAccommodationPerNight: number,
): {
    needs_compromise: boolean;
    blocker?: BlockerDetection;
    compromise_options?: CompromiseOption[];
} {
    const blocker = detectBlockers(
        constraints,
        minFlightCost,
        minAccommodationPerNight,
    );

    if (!blocker.has_blocker) {
        return {
            needs_compromise: false,
        };
    }

    const compromises = generateCompromises(constraints, blocker);

    return {
        needs_compromise: true,
        blocker,
        compromise_options: compromises,
    };
}
