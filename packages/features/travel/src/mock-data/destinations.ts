import type { Destination } from '@kit/shared/types/trip';

/**
 * Mock destination data for European cities
 * Used for development and testing before API integration
 */
export const MOCK_DESTINATIONS: Destination[] = [
    {
        id: '1',
        name: 'Paris',
        country: 'France',
        city_code: 'PAR',
        average_cost_per_day: 120,
        season_multiplier: {
            high: 1.5, // June-August
            medium: 1.0, // Apr-May, Sep-Oct
            low: 0.7, // Nov-Mar
        },
        best_months: [4, 5, 6, 9, 10], // Apr, May, Jun, Sep, Oct
        popular_neighborhoods: [
            {
                name: 'Le Marais',
                vibe: 'lively',
                avg_price_level: 4,
                bar_density: 25,
                restaurant_density: 40,
                attraction_density: 30,
            },
            {
                name: 'Montmartre',
                vibe: 'cultural',
                avg_price_level: 3,
                bar_density: 15,
                restaurant_density: 25,
                attraction_density: 35,
            },
            {
                name: 'Latin Quarter',
                vibe: 'nightlife',
                avg_price_level: 3,
                bar_density: 30,
                restaurant_density: 35,
                attraction_density: 20,
            },
        ],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    },
    {
        id: '2',
        name: 'Barcelona',
        country: 'Spain',
        city_code: 'BCN',
        average_cost_per_day: 95,
        season_multiplier: {
            high: 1.6,
            medium: 1.0,
            low: 0.7,
        },
        best_months: [4, 5, 6, 9, 10],
        popular_neighborhoods: [
            {
                name: 'Gothic Quarter',
                vibe: 'cultural',
                avg_price_level: 3,
                bar_density: 28,
                restaurant_density: 35,
                attraction_density: 40,
            },
            {
                name: 'El Born',
                vibe: 'hipster',
                avg_price_level: 3,
                bar_density: 32,
                restaurant_density: 38,
                attraction_density: 25,
            },
            {
                name: 'Eixample',
                vibe: 'lively',
                avg_price_level: 4,
                bar_density: 20,
                restaurant_density: 30,
                attraction_density: 35,
            },
        ],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    },
    {
        id: '3',
        name: 'Amsterdam',
        country: 'Netherlands',
        city_code: 'AMS',
        average_cost_per_day: 110,
        season_multiplier: {
            high: 1.5,
            medium: 1.0,
            low: 0.75,
        },
        best_months: [4, 5, 9, 10],
        popular_neighborhoods: [
            {
                name: 'De Pijp',
                vibe: 'hipster',
                avg_price_level: 3,
                bar_density: 22,
                restaurant_density: 28,
                attraction_density: 15,
            },
            {
                name: 'Jordaan',
                vibe: 'calm',
                avg_price_level: 4,
                bar_density: 18,
                restaurant_density: 25,
                attraction_density: 20,
            },
            {
                name: 'Leidseplein',
                vibe: 'nightlife',
                avg_price_level: 3,
                bar_density: 35,
                restaurant_density: 30,
                attraction_density: 10,
            },
        ],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    },
    {
        id: '4',
        name: 'Rome',
        country: 'Italy',
        city_code: 'ROM',
        average_cost_per_day: 100,
        season_multiplier: {
            high: 1.6,
            medium: 1.0,
            low: 0.7,
        },
        best_months: [4, 5, 9, 10, 11],
        popular_neighborhoods: [
            {
                name: 'Trastevere',
                vibe: 'lively',
                avg_price_level: 3,
                bar_density: 20,
                restaurant_density: 35,
                attraction_density: 25,
            },
            {
                name: 'Monti',
                vibe: 'hipster',
                avg_price_level: 3,
                bar_density: 18,
                restaurant_density: 28,
                attraction_density: 20,
            },
            {
                name: 'Centro Storico',
                vibe: 'touristy',
                avg_price_level: 5,
                bar_density: 15,
                restaurant_density: 30,
                attraction_density: 50,
            },
        ],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    },
    {
        id: '5',
        name: 'Lisbon',
        country: 'Portugal',
        city_code: 'LIS',
        average_cost_per_day: 75,
        season_multiplier: {
            high: 1.4,
            medium: 1.0,
            low: 0.8,
        },
        best_months: [3, 4, 5, 6, 9, 10],
        popular_neighborhoods: [
            {
                name: 'Bairro Alto',
                vibe: 'nightlife',
                avg_price_level: 2,
                bar_density: 40,
                restaurant_density: 30,
                attraction_density: 15,
            },
            {
                name: 'Alfama',
                vibe: 'cultural',
                avg_price_level: 2,
                bar_density: 12,
                restaurant_density: 20,
                attraction_density: 30,
            },
            {
                name: 'Chiado',
                vibe: 'lively',
                avg_price_level: 3,
                bar_density: 18,
                restaurant_density: 25,
                attraction_density: 25,
            },
        ],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    },
    {
        id: '6',
        name: 'Prague',
        country: 'Czech Republic',
        city_code: 'PRG',
        average_cost_per_day: 65,
        season_multiplier: {
            high: 1.5,
            medium: 1.0,
            low: 0.65,
        },
        best_months: [4, 5, 9, 10],
        popular_neighborhoods: [
            {
                name: 'Žižkov',
                vibe: 'hipster',
                avg_price_level: 2,
                bar_density: 35,
                restaurant_density: 25,
                attraction_density: 10,
            },
            {
                name: 'Old Town',
                vibe: 'touristy',
                avg_price_level: 4,
                bar_density: 20,
                restaurant_density: 35,
                attraction_density: 45,
            },
            {
                name: 'Vinohrady',
                vibe: 'residential',
                avg_price_level: 3,
                bar_density: 15,
                restaurant_density: 20,
                attraction_density: 8,
            },
        ],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    },
    {
        id: '7',
        name: 'Budapest',
        country: 'Hungary',
        city_code: 'BUD',
        average_cost_per_day: 60,
        season_multiplier: {
            high: 1.4,
            medium: 1.0,
            low: 0.7,
        },
        best_months: [4, 5, 6, 9, 10],
        popular_neighborhoods: [
            {
                name: 'District VII (Jewish Quarter)',
                vibe: 'nightlife',
                avg_price_level: 2,
                bar_density: 45,
                restaurant_density: 30,
                attraction_density: 20,
            },
            {
                name: 'Castle District',
                vibe: 'cultural',
                avg_price_level: 4,
                bar_density: 8,
                restaurant_density: 15,
                attraction_density: 40,
            },
            {
                name: 'District V (Downtown)',
                vibe: 'lively',
                avg_price_level: 3,
                bar_density: 25,
                restaurant_density: 35,
                attraction_density: 30,
            },
        ],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    },
    {
        id: '8',
        name: 'Berlin',
        country: 'Germany',
        city_code: 'BER',
        average_cost_per_day: 85,
        season_multiplier: {
            high: 1.3,
            medium: 1.0,
            low: 0.75,
        },
        best_months: [5, 6, 7, 8, 9],
        popular_neighborhoods: [
            {
                name: 'Kreuzberg',
                vibe: 'hipster',
                avg_price_level: 2,
                bar_density: 38,
                restaurant_density: 32,
                attraction_density: 15,
            },
            {
                name: 'Mitte',
                vibe: 'touristy',
                avg_price_level: 4,
                bar_density: 20,
                restaurant_density: 30,
                attraction_density: 45,
            },
            {
                name: 'Friedrichshain',
                vibe: 'nightlife',
                avg_price_level: 2,
                bar_density: 42,
                restaurant_density: 28,
                attraction_density: 12,
            },
        ],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    },
    {
        id: '9',
        name: 'Porto',
        country: 'Portugal',
        city_code: 'OPO',
        average_cost_per_day: 45,
        season_multiplier: {
            high: 1.4,
            medium: 1.0,
            low: 0.7,
        },
        best_months: [4, 5, 6, 9, 10],
        popular_neighborhoods: [
            {
                name: 'Ribeira',
                vibe: 'touristy',
                avg_price_level: 3,
                bar_density: 30,
                restaurant_density: 40,
                attraction_density: 35,
            },
            {
                name: 'Baixa',
                vibe: 'lively',
                avg_price_level: 2,
                bar_density: 35,
                restaurant_density: 30,
                attraction_density: 45,
            },
            {
                name: 'Cedofeita',
                vibe: 'hipster',
                avg_price_level: 2,
                bar_density: 20,
                restaurant_density: 25,
                attraction_density: 15,
            },
        ],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    },
    {
        id: '10',
        name: 'Krakow',
        country: 'Poland',
        city_code: 'KRK',
        average_cost_per_day: 40,
        season_multiplier: {
            high: 1.3,
            medium: 1.0,
            low: 0.6,
        },
        best_months: [5, 6, 9, 10],
        popular_neighborhoods: [
            {
                name: 'Stare Miasto',
                vibe: 'touristy',
                avg_price_level: 3,
                bar_density: 40,
                restaurant_density: 45,
                attraction_density: 50,
            },
            {
                name: 'Kazimierz',
                vibe: 'nightlife',
                avg_price_level: 2,
                bar_density: 45,
                restaurant_density: 35,
                attraction_density: 25,
            },
            {
                name: 'Podgórze',
                vibe: 'hipster',
                avg_price_level: 1,
                bar_density: 15,
                restaurant_density: 20,
                attraction_density: 15,
            },
        ],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    },
    {
        id: '11',
        name: 'Athens',
        country: 'Greece',
        city_code: 'ATH',
        average_cost_per_day: 55,
        season_multiplier: {
            high: 1.5,
            medium: 1.0,
            low: 0.7,
        },
        best_months: [4, 5, 9, 10],
        popular_neighborhoods: [
            {
                name: 'Plaka',
                vibe: 'touristy',
                avg_price_level: 3,
                bar_density: 20,
                restaurant_density: 45,
                attraction_density: 50,
            },
            {
                name: 'Monastiraki',
                vibe: 'lively',
                avg_price_level: 2,
                bar_density: 35,
                restaurant_density: 35,
                attraction_density: 40,
            },
            {
                name: 'Exarcheia',
                vibe: 'hipster',
                avg_price_level: 1,
                bar_density: 25,
                restaurant_density: 20,
                attraction_density: 10,
            },
        ],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    },
    {
        id: '12',
        name: 'Valencia',
        country: 'Spain',
        city_code: 'VLC',
        average_cost_per_day: 50,
        season_multiplier: {
            high: 1.5,
            medium: 1.0,
            low: 0.7,
        },
        best_months: [3, 4, 5, 6, 9, 10],
        popular_neighborhoods: [
            {
                name: 'Ciutat Vella',
                vibe: 'touristy',
                avg_price_level: 3,
                bar_density: 25,
                restaurant_density: 35,
                attraction_density: 45,
            },
            {
                name: 'Ruzafa',
                vibe: 'hipster',
                avg_price_level: 2,
                bar_density: 40,
                restaurant_density: 35,
                attraction_density: 15,
            },
            {
                name: 'El Cabanyal',
                vibe: 'cultural',
                avg_price_level: 1,
                bar_density: 20,
                restaurant_density: 25,
                attraction_density: 10,
            },
        ],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    },
];

export function getDestinationByCode(code: string): Destination | undefined {
    return MOCK_DESTINATIONS.find((d) => d.city_code === code);
}

export function getDestinationByName(name: string): Destination | undefined {
    return MOCK_DESTINATIONS.find(
        (d) => d.name.toLowerCase() === name.toLowerCase(),
    );
}

export function getAffordableDestinations(
    dailyBudget: number,
    travelDays: number,
): Destination[] {
    const totalBudget = dailyBudget * travelDays;
    const affordable = MOCK_DESTINATIONS.filter(
        (d) => d.average_cost_per_day * travelDays <= totalBudget,
    );
    // Shuffle for diversity — don't always put the cheapest first
    for (let i = affordable.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        // Use temp variable instead of destructuring — Turbopack doesn't handle
        // [arr[i], arr[j]] = [...] correctly when using array index targets
        const temp = affordable[i]!;
        affordable[i] = affordable[j]!;
        affordable[j] = temp;
    }
    return affordable;
}
