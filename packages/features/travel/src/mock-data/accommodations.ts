import type { AccommodationData } from '@kit/shared/types/trip';

/**
 * Mock accommodation data generator  
 * Simulates hotel/Airbnb search results
 */

interface AccommodationSearchParams {
    destinationCode: string;
    neighborhood?: string;
    checkIn: Date;
    checkOut: Date;
    maxPricePerNight?: number;
    preferredType?: 'hotel' | 'hostel' | 'airbnb' | 'any';
    allowedTypes?: string[]; // array of types to include — undefined means all
}

// Real accommodation templates by city with Booking.com deep links
const ACCOMMODATION_TEMPLATES: Record<
    string,
    Array<Omit<AccommodationData, 'total_price' | 'price_per_night'> & { base_price: number }>
> = {
    BCN: [
        {
            name: 'Yeah Hostel Barcelona',
            type: 'hostel',
            address: 'Carrer de Girona, 176',
            neighborhood: 'Eixample',
            base_price: 35,
            currency: 'EUR',
            rating: 4.6,
            review_count: 2450,
            amenities: ['Free WiFi', 'Rooftop Pool', 'Bar', 'Shared Kitchen'],
            booking_url: 'https://www.booking.com/hotel/es/yeah-hostel-barcelona.fr.html',
            distance_to_center_km: 1.5,
            nearby_transit: ['Metro Verdaguer', 'Bus 47'],
            thumbnail: '🏨',
        },
        {
            name: 'Praktik Vinoteca',
            type: 'hotel',
            address: 'Carrer de Balmes, 51',
            neighborhood: 'Eixample',
            base_price: 120,
            currency: 'EUR',
            rating: 4.5,
            review_count: 1890,
            amenities: ['Free WiFi', 'Wine Tasting', 'Terrace', 'AC'],
            booking_url: 'https://www.booking.com/hotel/es/praktik-vinoteca.fr.html',
            distance_to_center_km: 0.8,
            nearby_transit: ['Metro Universitat', 'Bus 63'],
            thumbnail: '🏩',
        },
        {
            name: 'Apartiments Independencia',
            type: 'airbnb',
            address: 'Independencia, 287',
            neighborhood: 'Sant Martí',
            base_price: 95,
            currency: 'EUR',
            rating: 4.3,
            review_count: 450,
            amenities: ['WiFi', 'Kitchen', 'Washing Machine', 'AC'],
            booking_url: 'https://www.booking.com/hotel/es/apartiments-independencia.fr.html',
            distance_to_center_km: 2.5,
            nearby_transit: ['Metro Encants', 'Bus 33'],
            thumbnail: '🏠',
        },
    ],
    PAR: [
        {
            name: 'St Christopher\'s Inn Paris - Canal',
            type: 'hostel',
            address: '159 Rue de Crimee',
            neighborhood: 'La Villette',
            base_price: 40,
            currency: 'EUR',
            rating: 4.0,
            review_count: 3200,
            amenities: ['Free WiFi', 'Bar', 'Restaurant', 'Terrace'],
            booking_url: 'https://www.booking.com/hotel/fr/st-christophers-paris-hostel-at-the-canal.fr.html',
            distance_to_center_km: 4.5,
            nearby_transit: ['Metro Crimée', 'Metro Riquet'],
            thumbnail: '🏨',
        },
        {
            name: 'Hôtel Henriette',
            type: 'hotel',
            address: '9 Rue des Gobelins',
            neighborhood: 'Latin Quarter',
            base_price: 145,
            currency: 'EUR',
            rating: 4.6,
            review_count: 670,
            amenities: ['Free WiFi', 'Garden', 'Design Interior', 'Breakfast'],
            booking_url: 'https://www.booking.com/hotel/fr/henriette.fr.html',
            distance_to_center_km: 2.8,
            nearby_transit: ['Metro Les Gobelins', 'Bus 27'],
            thumbnail: '🏩',
        },
        {
            name: 'Citadines Les Halles Paris',
            type: 'airbnb',
            address: '4 Rue des Innocents',
            neighborhood: 'Le Marais / Louvre',
            base_price: 180,
            currency: 'EUR',
            rating: 4.4,
            review_count: 1540,
            amenities: ['WiFi', 'Kitchenette', 'Gym', '24h Reception'],
            booking_url: 'https://www.booking.com/hotel/fr/citadines-les-halles-paris.fr.html',
            distance_to_center_km: 0.0,
            nearby_transit: ['Châtelet-Les Halles RER', 'Metro 1'],
            thumbnail: '🏠',
        },
    ],
    ROM: [
        {
            name: 'YellowSquare Rome',
            type: 'hostel',
            address: 'Via Palestro 51',
            neighborhood: 'Termini',
            base_price: 30,
            currency: 'EUR',
            rating: 4.5,
            review_count: 4500,
            amenities: ['Free WiFi', 'Bar', 'Club', 'Shared Kitchen'],
            booking_url: 'https://www.booking.com/hotel/it/yellow-rome.fr.html',
            distance_to_center_km: 1.8,
            nearby_transit: ['Metro Castro Pretorio', 'Termini Station'],
            thumbnail: '🏨',
        },
        {
            name: 'Hotel Artemide',
            type: 'hotel',
            address: 'Via Nazionale 22',
            neighborhood: 'Repubblica',
            base_price: 160,
            currency: 'EUR',
            rating: 4.9,
            review_count: 3200,
            amenities: ['Free WiFi', 'Spa', 'Rooftop Bar', 'Breakfast'],
            booking_url: 'https://www.booking.com/hotel/it/hotelartemide.fr.html',
            distance_to_center_km: 0.9,
            nearby_transit: ['Metro Repubblica', 'Bus 40'],
            thumbnail: '🏩',
        },
    ],
    LIS: [
        {
            name: 'Home Lisbon Hostel',
            type: 'hostel',
            address: 'Rua de São Nicolau 13',
            neighborhood: 'Baixa',
            base_price: 28,
            currency: 'EUR',
            rating: 4.8,
            review_count: 3100,
            amenities: ['Free WiFi', 'Famous Dinners', 'Bar', 'AC'],
            booking_url: 'https://www.booking.com/hotel/pt/home-lisbon-hostel.fr.html',
            distance_to_center_km: 0.0,
            nearby_transit: ['Metro Baixa-Chiado', 'Tram 28'],
            thumbnail: '🏨',
        },
        {
            name: 'Hotel da Baixa',
            type: 'hotel',
            address: 'Rua da Prata 116',
            neighborhood: 'Baixa',
            base_price: 135,
            currency: 'EUR',
            rating: 4.7,
            review_count: 1800,
            amenities: ['Free WiFi', 'Restaurant', 'Bar', 'Room Service'],
            booking_url: 'https://www.booking.com/hotel/pt/da-baixa.fr.html',
            distance_to_center_km: 0.1,
            nearby_transit: ['Metro Rossio', 'Bus 711'],
            thumbnail: '🏩',
        },
    ],
    BUD: [
        {
            name: 'Wombat\'s City Hostel Budapest',
            type: 'hostel',
            address: 'Kiraly utca 20',
            neighborhood: 'Jewish Quarter',
            base_price: 22,
            currency: 'EUR',
            rating: 4.4,
            review_count: 5600,
            amenities: ['Free WiFi', 'Bar', 'Guest Kitchen', 'Pool Table'],
            booking_url: 'https://www.booking.com/hotel/hu/wombats-city-hostel-budapest.fr.html',
            distance_to_center_km: 1.0,
            nearby_transit: ['Metro Deák Ferenc tér', 'Tram 47'],
            thumbnail: '🏨',
        },
        {
            name: 'Hotel Rum Budapest',
            type: 'hotel',
            address: 'Kecskeméti utca 9',
            neighborhood: 'City Center',
            base_price: 90,
            currency: 'EUR',
            rating: 4.6,
            review_count: 1200,
            amenities: ['Free WiFi', 'Rooftop Bar', 'Restaurant', 'Design Rooms'],
            booking_url: 'https://www.booking.com/hotel/hu/rum-budapest.fr.html',
            distance_to_center_km: 0.5,
            nearby_transit: ['Metro Kálvin tér', 'Tram 49'],
            thumbnail: '🏩',
        },
    ],
    LON: [
        {
            name: 'Wombat\'s City Hostel London',
            type: 'hostel',
            address: '7 Dock Street',
            neighborhood: 'Tower Hill',
            base_price: 45,
            currency: 'EUR',
            rating: 4.3,
            review_count: 4100,
            amenities: ['Free WiFi', 'Bar', 'Terrace', 'Kitchen'],
            booking_url: 'https://www.booking.com/hotel/gb/wombat-s-city-hostel-london.fr.html',
            distance_to_center_km: 3.5,
            nearby_transit: ['Tower Hill Tube', 'DLR'],
            thumbnail: '🏨',
        },
        {
            name: 'The Z Hotel Covent Garden',
            type: 'hotel',
            address: 'Bedford Street',
            neighborhood: 'Covent Garden',
            base_price: 160,
            currency: 'EUR',
            rating: 4.2,
            review_count: 2800,
            amenities: ['Free WiFi', 'AC', 'Compact Rooms', 'Central'],
            booking_url: 'https://www.booking.com/hotel/gb/the-z-covent-garden.fr.html',
            distance_to_center_km: 0.1,
            nearby_transit: ['Covent Garden Tube', 'Leicester Square Tube'],
            thumbnail: '🏩',
        },
    ],
    BER: [
        {
            name: 'Circus Hostel',
            type: 'hostel',
            address: 'Weinbergsweg 1A',
            neighborhood: 'Mitte',
            base_price: 30,
            currency: 'EUR',
            rating: 4.5,
            review_count: 3400,
            amenities: ['Free WiFi', 'Microbrewery', 'Cafe', 'Rent-a-bike'],
            booking_url: 'https://www.booking.com/hotel/de/the-circus-hostel.fr.html',
            distance_to_center_km: 1.2,
            nearby_transit: ['U-Rosenthaler Platz', 'Tram M8'],
            thumbnail: '🏨',
        },
        {
            name: 'Motel One Berlin-Alexanderplatz',
            type: 'hotel',
            address: 'Dircksenstr. 36',
            neighborhood: 'Mitte',
            base_price: 95,
            currency: 'EUR',
            rating: 4.6,
            review_count: 5100,
            amenities: ['Free WiFi', 'Lounge', 'AC', 'Styles Design'],
            booking_url: 'https://www.booking.com/hotel/de/motel-one-berlin-alexanderplatz.fr.html',
            distance_to_center_km: 0.5,
            nearby_transit: ['Alexanderplatz Station', 'S-Bahn'],
            thumbnail: '🏩',
        },
    ],
    PRG: [
        {
            name: 'Sophie\'s Hostel',
            type: 'hostel',
            address: 'Melounova 2',
            neighborhood: 'New Town',
            base_price: 25,
            currency: 'EUR',
            rating: 4.7,
            review_count: 2100,
            amenities: ['Free WiFi', 'Kitchen', 'Bar', 'Events'],
            booking_url: 'https://www.booking.com/hotel/cz/miss-sophies.fr.html',
            distance_to_center_km: 1.5,
            nearby_transit: ['Tram I.P. Pavlova', 'Metro C'],
            thumbnail: '🏨',
        },
        {
            name: 'Mama Shelter Prague',
            type: 'hotel',
            address: 'Veletržní 1502/20',
            neighborhood: 'Holešovice',
            base_price: 85,
            currency: 'EUR',
            rating: 4.5,
            review_count: 1500,
            amenities: ['Free WiFi', 'Fun Design', 'Restaurant', 'Arcade'],
            booking_url: 'https://www.booking.com/hotel/cz/mama-shelter-prague.fr.html',
            distance_to_center_km: 2.5,
            nearby_transit: ['Tram Veletržní palác', 'Metro C'],
            thumbnail: '🏩',
        },
    ],
    AMS: [
        {
            name: 'ClinkNOORD Hostel',
            type: 'hostel',
            address: 'Badhuiskade 3',
            neighborhood: 'Amsterdam North',
            base_price: 35,
            currency: 'EUR',
            rating: 4.1,
            review_count: 6700,
            amenities: ['Free WiFi', 'Bar', 'Kitchen', 'Ferry Access'],
            booking_url: 'https://www.booking.com/hotel/nl/clinknoord.fr.html',
            distance_to_center_km: 1.8,
            nearby_transit: ['Ferry Buiksloterweg', 'Centraal Station'],
            thumbnail: '🏨',
        },
        {
            name: 'CitizenM Amsterdam South',
            type: 'hotel',
            address: 'Prinses Irenestraat 30',
            neighborhood: 'Zuid',
            base_price: 130,
            currency: 'EUR',
            rating: 4.5,
            review_count: 2900,
            amenities: ['Free WiFi', 'XL Bed', 'Mood Lighting', '24h Food'],
            booking_url: 'https://www.booking.com/hotel/nl/citizenm-amsterdam-city.fr.html',
            distance_to_center_km: 3.5,
            nearby_transit: ['Tram Prinses Irenestraat', 'Station Zuid'],
            thumbnail: '🏩',
        },
    ]
};

// Fallback template for cities without specific data
const FALLBACK_ACCOMMODATIONS = [
    {
        name: 'City Center Hostel',
        type: 'hostel' as const,
        neighborhood: 'City Center',
        base_price: 25,
        rating: 4.1,
        review_count: 234,
        amenities: ['Free WiFi', 'Bar', 'Kitchen'],
        distance_to_center_km: 0.8,
    },
    {
        name: 'Downtown Hotel',
        type: 'hotel' as const,
        neighborhood: 'Downtown',
        base_price: 70,
        rating: 4.4,
        review_count: 456,
        amenities: ['WiFi', 'Breakfast', 'Gym'],
        distance_to_center_km: 0.5,
    },
    {
        name: 'Local Apartment',
        type: 'airbnb' as const,
        neighborhood: 'Residential',
        base_price: 55,
        rating: 4.6,
        review_count: 89,
        amenities: ['WiFi', 'Kitchen', 'Balcony'],
        distance_to_center_km: 1.5,
    },
];

/**
 * Generate mock accommodations for a destination
 */
export function generateMockAccommodations(
    params: AccommodationSearchParams,
): AccommodationData[] {
    const { destinationCode, checkIn, checkOut, maxPricePerNight, preferredType, allowedTypes } = params;


    const nights = Math.ceil(
        (checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24),
    );

    const templates =
        ACCOMMODATION_TEMPLATES[destinationCode] ||
        FALLBACK_ACCOMMODATIONS.map((acc, idx) => ({
            ...acc,
            address: `Street ${idx + 1}, City`,
            currency: 'EUR',
            booking_url: `https://www.booking.com/searchresults.fr.html?ss=${encodeURIComponent(destinationCode)}`, // Generic fallback
            nearby_transit: ['Metro', 'Bus'],
            thumbnail: acc.type === 'hostel' ? '🏨' : acc.type === 'hotel' ? '🏩' : '🏠',
        }));

    return templates
        .filter((template) => {
            // Strict type filter: if allowedTypes is provided, only include matching types
            if (allowedTypes && allowedTypes.length > 0) {
                if (!allowedTypes.includes(template.type)) return false;
            } else if (preferredType && preferredType !== 'any') {
                if (template.type !== preferredType) return false;
            }
            if (maxPricePerNight && template.base_price > maxPricePerNight) {
                return false;
            }
            return true;
        })
        .map((template) => {
            // Generate booking URL with dates
            const checkInStr = checkIn.toISOString().split('T')[0]; // YYYY-MM-DD
            const checkOutStr = checkOut.toISOString().split('T')[0];

            let bookingUrl = template.booking_url;

            if (bookingUrl.includes('/hotel/')) {
                // It's a specific hotel deep link
                const separator = bookingUrl.includes('?') ? '&' : '?';
                bookingUrl = `${bookingUrl}${separator}checkin=${checkInStr}&checkout=${checkOutStr}&group_adults=2&no_rooms=1&group_children=0`;
            } else {
                // Search URL
                const cityName = {
                    BCN: 'Barcelona',
                    AMS: 'Amsterdam',
                    ROM: 'Rome',
                    LIS: 'Lisbon',
                    PRG: 'Prague',
                    BUD: 'Budapest',
                    BER: 'Berlin',
                    PAR: 'Paris',
                    LON: 'London',
                }[destinationCode] || destinationCode;

                bookingUrl = `https://www.booking.com/searchresults.fr.html?ss=${encodeURIComponent(cityName)}&checkin=${checkInStr}&checkout=${checkOutStr}&group_adults=2&no_rooms=1&group_children=0`;
            }

            return {
                ...template,
                price_per_night: template.base_price,
                total_price: template.base_price * nights, // total_price reflects the total cost of the stay
                booking_url: bookingUrl,
            };
        });
}

/**
 * Get cheapest accommodation
 */
export function getCheapestAccommodation(
    accommodations: AccommodationData[],
): AccommodationData | undefined {
    if (accommodations.length === 0) return undefined;
    return accommodations.reduce((cheapest, current) =>
        current.total_price < cheapest.total_price ? current : cheapest,
    );
}

/**
 * Get best-rated accommodation within budget
 */
export function getBestRatedWithinBudget(
    accommodations: AccommodationData[],
    maxBudget: number,
): AccommodationData | undefined {
    const affordable = accommodations.filter((acc) => acc.total_price <= maxBudget);
    if (affordable.length === 0) return undefined;

    return affordable.reduce((best, current) =>
        current.rating > best.rating ? current : best,
    );
}
