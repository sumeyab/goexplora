import type {
    NeighborhoodData,
    NeighborhoodScore,
    NeighborhoodVibe,
    TravelWith,
    Vibe,
} from '@kit/shared';

/**
 * Neighborhood Scorer
 * 
 * Analyzes accommodation neighborhoods and calculates how well they match
 * the traveler's profile (vibe + travel companions).
 * 
 * Scoring is based on:
 * 1. Vibe match (50%) - Does the neighborhood atmosphere match the desired trip vibe?
 * 2. Travel companion match (30%) - Is it suitable for families/friends/couples/solo?
 * 3. Value for money (20%) - Price level vs allocated budget
 */

interface ScoringParams {
    neighborhood: NeighborhoodData;
    userVibe: Vibe;
    travelWith: TravelWith;
    accommodationBudgetPerNight: number;
}

/**
 * Main scoring function
 */
export function scoreNeighborhood(params: ScoringParams): NeighborhoodScore {
    const { neighborhood, userVibe, travelWith, accommodationBudgetPerNight } = params;

    // Calculate individual scores
    const vibeScore = calculateVibeMatchScore(neighborhood, userVibe);
    const companionScore = calculateCompanionMatchScore(neighborhood, travelWith);
    const valueScore = calculateValueScore(
        neighborhood.avg_price_level,
        accommodationBudgetPerNight,
    );

    // Weighted average: vibe (50%), companion (30%), value (20%)
    const totalScore = Math.round(
        vibeScore * 0.5 + companionScore * 0.3 + valueScore * 0.2,
    );

    return {
        vibe: neighborhood.vibe,
        match_score: Math.min(100, Math.max(0, totalScore)),
        recommendation: generateRecommendation(
            neighborhood,
            userVibe,
            travelWith,
            totalScore,
        ),
        icon: getVibeIcon(neighborhood.vibe),
    };
}

/**
 * Calculate how well the neighborhood vibe matches the user's desired trip vibe
 */
function calculateVibeMatchScore(
    neighborhood: NeighborhoodData,
    userVibe: Vibe,
): number {
    let score = 50; // Base score

    const { vibe, bar_density, restaurant_density, attraction_density } =
        neighborhood;

    switch (userVibe) {
        case 'party':
            // Party vibes love nightlife and bars
            if (vibe === 'nightlife') score += 40;
            else if (vibe === 'lively') score += 30;
            else if (vibe === 'hipster') score += 20;
            else if (vibe === 'calm') score -= 20;

            // Bonus for high bar density
            if (bar_density > 30) score += 10;
            else if (bar_density < 15) score -= 10;
            break;

        case 'culture':
            // Culture seekers prefer attractions and museums
            if (vibe === 'cultural') score += 40;
            else if (vibe === 'touristy') score += 25;
            else if (vibe === 'hipster') score += 15;

            // Bonus for high attraction density
            if (attraction_density > 30) score += 10;
            else if (attraction_density < 15) score -= 5;
            break;

        case 'foodie':
            // Foodies want restaurants and local vibes
            if (vibe === 'lively') score += 35;
            else if (vibe === 'hipster') score += 30;
            else if (vibe === 'cultural') score += 20;

            // Bonus for high restaurant density
            if (restaurant_density > 30) score += 15;
            else if (restaurant_density < 20) score -= 10;
            break;

        case 'relaxed':
            // Relaxed travelers prefer calm neighborhoods
            if (vibe === 'calm') score += 40;
            else if (vibe === 'residential') score += 35;
            else if (vibe === 'family-friendly') score += 25;
            else if (vibe === 'nightlife') score -= 25;

            // Penalty for too much noise
            if (bar_density > 35) score -= 15;
            break;

        case 'adventure':
            // Adventure seekers like varied, accessible areas
            if (vibe === 'lively') score += 30;
            else if (vibe === 'hipster') score += 25;
            else if (vibe === 'cultural') score += 20;

            // Balance is key
            const totalDensity =
                bar_density + restaurant_density + attraction_density;
            if (totalDensity > 70) score += 10;
            break;
    }

    return Math.min(100, Math.max(0, score));
}

/**
 * Calculate how well the neighborhood suits the travel companions
 */
function calculateCompanionMatchScore(
    neighborhood: NeighborhoodData,
    travelWith: TravelWith,
): number {
    let score = 50; // Base score

    const { vibe, bar_density, avg_price_level } = neighborhood;

    switch (travelWith) {
        case 'family':
            // Families need calm, safe, family-friendly areas
            if (vibe === 'family-friendly') score += 40;
            else if (vibe === 'calm') score += 30;
            else if (vibe === 'residential') score += 25;
            else if (vibe === 'nightlife') score -= 30;

            // Penalty for too many bars
            if (bar_density > 30) score -= 15;
            break;

        case 'friends':
            // Friends want lively, social areas
            if (vibe === 'lively') score += 35;
            else if (vibe === 'nightlife') score += 40;
            else if (vibe === 'hipster') score += 25;
            else if (vibe === 'calm') score -= 10;

            // Bonus for social areas
            if (bar_density > 25) score += 15;
            break;

        case 'couple':
            // Couples want balance: romantic but not too quiet
            if (vibe === 'cultural') score += 30;
            else if (vibe === 'lively') score += 25;
            else if (vibe === 'hipster') score += 20;
            else if (vibe === 'calm') score += 15;

            // Prefer mid-range price (more romantic)
            if (avg_price_level >= 3 && avg_price_level <= 4) score += 10;
            break;

        case 'solo':
            // Solo travelers want accessible, social areas
            if (vibe === 'lively') score += 30;
            else if (vibe === 'hipster') score += 25;
            else if (vibe === 'cultural') score += 20;
            else if (vibe === 'residential') score -= 10;

            // Bonus for social density
            if (bar_density > 20) score += 10;
            break;
    }

    return Math.min(100, Math.max(0, score));
}

/**
 * Calculate value score based on price level vs budget
 */
function calculateValueScore(
    neighborhoodPriceLevel: number,
    budgetPerNight: number,
): number {
    // Map budget to expected price level (1-5)
    let expectedPriceLevel: number;

    if (budgetPerNight < 30) expectedPriceLevel = 1;
    else if (budgetPerNight < 50) expectedPriceLevel = 2;
    else if (budgetPerNight < 80) expectedPriceLevel = 3;
    else if (budgetPerNight < 120) expectedPriceLevel = 4;
    else expectedPriceLevel = 5;

    // Calculate difference
    const difference = Math.abs(neighborhoodPriceLevel - expectedPriceLevel);

    // Perfect match = 100, each level difference = -20
    const score = 100 - difference * 20;

    return Math.max(0, score);
}

/**
 * Generate user-friendly recommendation text
 */
function generateRecommendation(
    neighborhood: NeighborhoodData,
    userVibe: Vibe,
    travelWith: TravelWith,
    score: number,
): string {
    const { vibe } = neighborhood;

    // Score categories
    if (score >= 85) {
        return getExcellentRecommendation(vibe, travelWith, userVibe);
    } else if (score >= 70) {
        return getGoodRecommendation(vibe, travelWith);
    } else if (score >= 50) {
        return getDecentRecommendation(vibe);
    } else {
        return getMismatchRecommendation(vibe, userVibe);
    }
}

function getExcellentRecommendation(
    vibe: NeighborhoodVibe,
    travelWith: TravelWith,
    userVibe: Vibe,
): string {
    const recommendations: Record<string, string> = {
        nightlife:
            travelWith === 'friends'
                ? 'Parfait pour faire la fête entre amis !'
                : 'Quartier très animé, idéal pour la vie nocturne',
        lively:
            userVibe === 'foodie'
                ? 'Excellent choix pour les gourmets, plein de restos'
                : 'Quartier dynamique avec une super ambiance',
        cultural: 'Idéal pour découvrir la culture locale',
        calm:
            travelWith === 'couple'
                ? 'Quartier calme et romantique'
                : 'Parfait pour se reposer',
        hipster: 'Quartier branché avec une scène locale authentique',
        'family-friendly': 'Très adapté pour les familles',
        touristy: 'Centre touristique, tout à proximité',
        residential: 'Expérience locale authentique',
    };

    return recommendations[vibe] || 'Très bon choix pour votre séjour';
}

function getGoodRecommendation(
    vibe: NeighborhoodVibe,
    travelWith: TravelWith,
): string {
    const prefix = travelWith === 'family' ? 'Bon choix pour' : 'Bien adapté à';
    return `${prefix} un séjour ${vibe === 'calm' ? 'relaxant' : 'découverte'}`;
}

function getDecentRecommendation(vibe: NeighborhoodVibe): string {
    return `Quartier ${vibe === 'calm' ? 'calme' : 'vivant'}, option intéressante`;
}

function getMismatchRecommendation(
    vibe: NeighborhoodVibe,
    userVibe: Vibe,
): string {
    if (userVibe === 'party' && vibe === 'calm') {
        return 'Quartier calme, moins festif que souhaité';
    }
    if (userVibe === 'relaxed' && vibe === 'nightlife') {
        return 'Quartier animé, peut être bruyant';
    }
    return 'Option alternative disponible';
}

/**
 * Get emoji icon for neighborhood vibe
 */
export function getVibeIcon(vibe: NeighborhoodVibe): string {
    const icons: Record<NeighborhoodVibe, string> = {
        nightlife: '🎉',
        lively: '✨',
        cultural: '🎨',
        calm: '🌙',
        hipster: '🎸',
        'family-friendly': '👨‍👩‍👧',
        touristy: '📸',
        residential: '🏘️',
    };

    return icons[vibe] || '📍';
}
