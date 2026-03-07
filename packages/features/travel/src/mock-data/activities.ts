import type { Activity, Vibe } from '@kit/shared/types/trip';

/**
 * Mock activities database by destination
 */

export const MOCK_ACTIVITIES: Record<string, Activity[]> = {
    BCN: [
        // Culture
        {
            id: 'bcn-1',
            destination_id: '2',
            name: 'Sagrada Familia Skip-the-Line',
            description: 'Visit Gaudí\'s masterpiece with priority access',
            category: 'museum',
            price: 26,
            duration_minutes: 120,
            vibe_tags: ['culture'],
            booking_url: 'https://www.getyourguide.com/sagrada-familia',
            rating: 4.8,
            neighborhood: 'Eixample',
            is_free: false,
            created_at: new Date().toISOString(),
        },
        {
            id: 'bcn-2',
            name: 'Park Güell Tour',
            destination_id: '2',
            description: 'Explore Gaudí\'s colorful mosaic park',
            category: 'tour',
            price: 12,
            duration_minutes: 90,
            vibe_tags: ['culture', 'adventure'],
            booking_url: 'https://www.getyourguide.com/park-guell',
            rating: 4.6,
            neighborhood: 'Gràcia',
            is_free: false,
            created_at: new Date().toISOString(),
        },
        // Nightlife & Party
        {
            id: 'bcn-3',
            name: 'Flamenco Show + Tapas',
            destination_id: '2',
            description: 'Authentic flamenco performance with dinner',
            category: 'nightlife',
            price: 45,
            duration_minutes: 180,
            vibe_tags: ['party', 'culture', 'foodie'],
            booking_url: 'https://www.getyourguide.com/flamenco',
            rating: 4.7,
            neighborhood: 'Gothic Quarter',
            is_free: false,
            created_at: new Date().toISOString(),
        },
        {
            id: 'bcn-4',
            name: 'Barcelona Pub Crawl',
            destination_id: '2',
            description: 'Bar hopping in the Gothic Quarter and El Born',
            category: 'nightlife',
            price: 15,
            duration_minutes: 240,
            vibe_tags: ['party'],
            booking_url: 'https://www.barcelona-pubcrawl.com',
            rating: 4.5,
            neighborhood: 'Gothic Quarter',
            is_free: false,
            created_at: new Date().toISOString(),
        },
        // Free activities
        {
            id: 'bcn-5',
            name: 'Barceloneta Beach Walk',
            destination_id: '2',
            description: 'Stroll along the Mediterranean beachfront',
            category: 'free',
            price: 0,
            duration_minutes: 60,
            vibe_tags: ['relaxed', 'adventure'],
            booking_url: null,
            rating: 4.4,
            neighborhood: 'Barceloneta',
            is_free: true,
            created_at: new Date().toISOString(),
        },
        {
            id: 'bcn-6',
            name: 'La Boqueria Market',
            destination_id: '2',
            description: 'Explore the famous food market',
            category: 'free',
            price: 0,
            duration_minutes: 90,
            vibe_tags: ['foodie', 'culture'],
            booking_url: null,
            rating: 4.6,
            neighborhood: 'El Raval',
            is_free: true,
            created_at: new Date().toISOString(),
        },
        // Food
        {
            id: 'bcn-7',
            name: 'Tapas & Wine Tasting Tour',
            destination_id: '2',
            description: 'Guided food tour through local tapas bars',
            category: 'food',
            price: 55,
            duration_minutes: 180,
            vibe_tags: ['foodie', 'culture'],
            booking_url: 'https://www.getyourguide.com/tapas-tour',
            rating: 4.9,
            neighborhood: 'El Born',
            is_free: false,
            created_at: new Date().toISOString(),
        },
    ],
    PAR: [
        // Culture
        {
            id: 'par-1',
            destination_id: '1',
            name: 'Louvre Museum Skip-the-Line',
            description: 'Priority access to the world\'s largest art museum',
            category: 'museum',
            price: 22,
            duration_minutes: 180,
            vibe_tags: ['culture'],
            booking_url: 'https://www.getyourguide.com/louvre',
            rating: 4.7,
            neighborhood: 'Louvre - Palais-Royal',
            is_free: false,
            created_at: new Date().toISOString(),
        },
        {
            id: 'par-2',
            name: 'Eiffel Tower Summit',
            destination_id: '1',
            description: 'Access to the top of the Eiffel Tower',
            category: 'tour',
            price: 28,
            duration_minutes: 120,
            vibe_tags: ['culture', 'adventure'],
            booking_url: 'https://www.getyourguide.com/eiffel',
            rating: 4.8,
            neighborhood: '7th Arrondissement',
            is_free: false,
            created_at: new Date().toISOString(),
        },
        // Free
        {
            id: 'par-3',
            name: 'Montmartre Walking Tour',
            destination_id: '1',
            description: 'Self-guided walk through the artistic quarter',
            category: 'free',
            price: 0,
            duration_minutes: 120,
            vibe_tags: ['culture', 'relaxed'],
            booking_url: null,
            rating: 4.5,
            neighborhood: 'Montmartre',
            is_free: true,
            created_at: new Date().toISOString(),
        },
        {
            id: 'par-4',
            name: 'Seine River Walk',
            destination_id: '1',
            description: 'Stroll along the Seine with iconic views',
            category: 'free',
            price: 0,
            duration_minutes: 90,
            vibe_tags: ['relaxed', 'culture'],
            booking_url: null,
            rating: 4.6,
            neighborhood: 'Central Paris',
            is_free: true,
            created_at: new Date().toISOString(),
        },
        // Food
        {
            id: 'par-5',
            name: 'French Cooking Class',
            destination_id: '1',
            description: 'Learn to cook classic French dishes',
            category: 'food',
            price: 75,
            duration_minutes: 240,
            vibe_tags: ['foodie', 'culture'],
            booking_url: 'https://www.getyourguide.com/cooking-class',
            rating: 4.9,
            neighborhood: 'Le Marais',
            is_free: false,
            created_at: new Date().toISOString(),
        },
        // Nightlife
        {
            id: 'par-6',
            name: 'Moulin Rouge Cabaret Show',
            destination_id: '1',
            description: 'Iconic cabaret performance with champagne',
            category: 'nightlife',
            price: 95,
            duration_minutes: 120,
            vibe_tags: ['party', 'culture'],
            booking_url: 'https://www.moulinrouge.fr',
            rating: 4.6,
            neighborhood: 'Pigalle',
            is_free: false,
            created_at: new Date().toISOString(),
        },
    ],
    LIS: [
        {
            id: 'lis-1',
            destination_id: '5',
            name: 'Tram 28 Ride',
            description: 'Iconic yellow tram through historic neighborhoods',
            category: 'tour',
            price: 3,
            duration_minutes: 45,
            vibe_tags: ['culture', 'adventure'],
            booking_url: null,
            rating: 4.5,
            neighborhood: 'Alfama',
            is_free: false,
            created_at: new Date().toISOString(),
        },
        {
            id: 'lis-2',
            name: 'Belém Tower & Jerónimos Monastery',
            destination_id: '5',
            description: 'Visit UNESCO World Heritage sites',
            category: 'museum',
            price: 14,
            duration_minutes: 150,
            vibe_tags: ['culture'],
            booking_url: 'https://www.getyourguide.com/belem',
            rating: 4.7,
            neighborhood: 'Belém',
            is_free: false,
            created_at: new Date().toISOString(),
        },
        {
            id: 'lis-3',
            name: 'Fado Night in Alfama',
            destination_id: '5',
            description: 'Traditional Portuguese music with dinner',
            category: 'nightlife',
            price: 35,
            duration_minutes: 180,
            vibe_tags: ['culture', 'foodie', 'relaxed'],
            booking_url: 'https://www.getyourguide.com/fado',
            rating: 4.8,
            neighborhood: 'Alfama',
            is_free: false,
            created_at: new Date().toISOString(),
        },
        {
            id: 'lis-4',
            name: 'Miradouro Sunset Views',
            destination_id: '5',
            description: 'Free scenic viewpoints across the city',
            category: 'free',
            price: 0,
            duration_minutes: 60,
            vibe_tags: ['relaxed', 'adventure'],
            booking_url: null,
            rating: 4.7,
            neighborhood: 'Graça',
            is_free: true,
            created_at: new Date().toISOString(),
        },
    ],
    BUD: [
        {
            id: 'bud-1',
            destination_id: '7',
            name: 'Ruin Bar Crawl',
            description: 'Party in Budapest\'s famous ruin pubs',
            category: 'nightlife',
            price: 12,
            duration_minutes: 240,
            vibe_tags: ['party'],
            booking_url: 'https://www.budapest-pubcrawl.com',
            rating: 4.6,
            neighborhood: 'District VII',
            is_free: false,
            created_at: new Date().toISOString(),
        },
        {
            id: 'bud-2',
            name: 'Thermal Bath Experience (Széchenyi)',
            destination_id: '7',
            description: 'Relax in historic thermal baths',
            category: 'outdoor',
            price: 22,
            duration_minutes: 180,
            vibe_tags: ['relaxed'],
            booking_url: 'https://www.getyourguide.com/szechenyi',
            rating: 4.8,
            neighborhood: 'City Park',
            is_free: false,
            created_at: new Date().toISOString(),
        },
        {
            id: 'bud-3',
            destination_id: '7',
            name: 'Buda Castle District Walk',
            description: 'Explore the historic castle area',
            category: 'free',
            price: 0,
            duration_minutes: 120,
            vibe_tags: ['culture', 'adventure'],
            booking_url: null,
            rating: 4.6,
            neighborhood: 'Castle District',
            is_free: true,
            created_at: new Date().toISOString(),
        },
    ],
};

/**
 * Get activities for a destination filtered by vibe
 */
export function getActivitiesByVibe(
    destinationCode: string,
    vibe: Vibe,
    maxActivities: number = 5,
): Activity[] {
    const activities = MOCK_ACTIVITIES[destinationCode] || [];

    return activities
        .filter((activity) => activity.vibe_tags.includes(vibe))
        .sort((a, b) => (b.rating || 0) - (a.rating || 0))
        .slice(0, maxActivities);
}

/**
 * Get activities within budget
 */
export function getActivitiesWithinBudget(
    destinationCode: string,
    maxBudget: number,
): Activity[] {
    const activities = MOCK_ACTIVITIES[destinationCode] || [];

    return activities
        .filter((activity) => activity.price <= maxBudget)
        .sort((a, b) => a.price - b.price);
}

/**
 * Get free activities
 */
export function getFreeActivities(destinationCode: string): Activity[] {
    const activities = MOCK_ACTIVITIES[destinationCode] || [];
    return activities.filter((activity) => activity.is_free);
}

/**
 * Get recommended mix of paid and free activities based on budget and vibe
 */
export function getRecommendedActivities(
    destinationCode: string,
    vibe: Vibe,
    activityBudget: number,
    includePaidActivities: boolean = true,
): Activity[] {
    const activities = MOCK_ACTIVITIES[destinationCode] || [];

    // Get activities matching the vibe
    const matchingActivities = activities.filter((activity) =>
        activity.vibe_tags.includes(vibe),
    );

    // Separate paid and free
    const paidActivities = matchingActivities
        .filter((a) => !a.is_free)
        .sort((a, b) => (b.rating || 0) - (a.rating || 0));

    const freeActivities = matchingActivities
        .filter((a) => a.is_free)
        .sort((a, b) => (b.rating || 0) - (a.rating || 0));

    const selected: Activity[] = [];
    let remainingBudget = activityBudget;

    // Add top paid activities that fit budget (only if user wants paid activities)
    if (includePaidActivities) {
        for (const activity of paidActivities) {
            if (activity.price <= remainingBudget) {
                selected.push(activity);
                remainingBudget -= activity.price;

                if (selected.length >= 3) break; // Max 3 paid activities
            }
        }
    }

    // Add 1-2 free activities
    selected.push(...freeActivities.slice(0, 2));

    return selected;
}
