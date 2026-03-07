import type { FlightData } from '@kit/shared/types/trip';

/**
 * Mock flight data generator
 * Simulates flight search results based on origin, destination, and dates
 */

interface FlightSearchParams {
    from: string; // City code or airport
    to: string; // Destination city code
    departureDate: Date;
    returnDate: Date;
    passengerCount?: number;
}

// Base flight prices between origin and popular European cities (one-way in EUR)
// Adjusted for low-budget travelers (Ryanair, EasyJet deals)
const FLIGHT_BASE_PRICES: Record<string, Record<string, number>> = {
    // From Paris (Low-cost bases like Beauvais or Orly included)
    PAR: {
        BCN: 45,
        AMS: 55,
        ROM: 35,
        LIS: 60,
        PRG: 40,
        BUD: 50,
        BER: 35,
        OPO: 30,
        KRK: 35,
        ATH: 65,
        VLC: 40,
    },
    // From London (Stansted/Gatwick)
    LON: {
        PAR: 30,
        BCN: 40,
        AMS: 35,
        ROM: 45,
        LIS: 50,
        PRG: 40,
        BUD: 45,
        BER: 35,
        OPO: 35,
        KRK: 30,
        ATH: 60,
        VLC: 45,
    },
    // From Nice
    NCE: {
        BCN: 35,
        AMS: 60,
        ROM: 30,
        LIS: 55,
        PRG: 50,
        BUD: 55,
        BER: 45,
        PAR: 40,
        OPO: 45,
        KRK: 50,
        ATH: 80,
        VLC: 35,
    },
};

// Airline carriers with realistic branding
const CARRIERS = [
    { code: 'FR', name: 'Ryanair', logo: '✈️', price_tier: 'budget' },
    { code: 'U2', name: 'easyJet', logo: '🛫', price_tier: 'budget' },
    { code: 'W6', name: 'Wizz Air', logo: '🛩️', price_tier: 'budget' },
    { code: 'AF', name: 'Air France', logo: '🇫🇷', price_tier: 'standard' },
    { code: 'LH', name: 'Lufthansa', logo: '🇩🇪', price_tier: 'standard' },
    { code: 'BA', name: 'British Airways', logo: '🇬🇧', price_tier: 'premium' },
];

/**
 * Generates mock flight options for a given route and dates
 */
export function generateMockFlights(
    params: FlightSearchParams,
): FlightData[] {
    const { from, to, departureDate, returnDate } = params;

    // Get base price or use a default if route not found
    const basePriceOneWay = FLIGHT_BASE_PRICES[from]?.[to] || FLIGHT_BASE_PRICES.LON?.[to] || 70;
    const roundTripBasePrice = basePriceOneWay * 2;

    const flights: FlightData[] = [];

    // Generate Kayak deep link (reliable URL format with IATA codes)
    const depYear = departureDate.getFullYear();
    const depMonth = String(departureDate.getMonth() + 1).padStart(2, '0');
    const depDay = String(departureDate.getDate()).padStart(2, '0');
    const retYear = returnDate.getFullYear();
    const retMonth = String(returnDate.getMonth() + 1).padStart(2, '0');
    const retDay = String(returnDate.getDate()).padStart(2, '0');

    const depDateStr = `${depYear}-${depMonth}-${depDay}`;
    const retDateStr = `${retYear}-${retMonth}-${retDay}`;

    const fromAirport = getAirportCode(from);
    const toAirport = getAirportCode(to);

    // Skyscanner search for cheapest flights
    const skyscannerUrl = `https://www.skyscanner.fr/transport/vols/${fromAirport}/${toAirport}/${depDateStr.replace(/-/g, '')}/${retDateStr.replace(/-/g, '')}/?adultsv2=1&currency=EUR`;

    const flightSearchUrl = skyscannerUrl;

    // Generate 3-5 flight options with varying prices and times
    const options = [
        // Budget early morning flight
        {
            carrier: CARRIERS[0], // Ryanair
            departureTime: '06:30',
            arrivalTime: '09:45',
            returnDepartureTime: '20:15',
            returnArrivalTime: '23:30',
            priceMultiplier: 0.7,
            hasLayovers: false,
        },
        // Mid-day easyJet
        {
            carrier: CARRIERS[1], // easyJet
            departureTime: '11:20',
            arrivalTime: '14:35',
            returnDepartureTime: '15:45',
            returnArrivalTime: '19:00',
            priceMultiplier: 1.0,
            hasLayovers: false,
        },
        // Standard carrier with better times
        {
            carrier: CARRIERS[3], // Air France
            departureTime: '09:45',
            arrivalTime: '13:00',
            returnDepartureTime: '17:30',
            returnArrivalTime: '20:45',
            priceMultiplier: 1.3,
            hasLayovers: false,
        },
        // Budget with layover (cheaper)
        {
            carrier: CARRIERS[2], // Wizz Air
            departureTime: '07:15',
            arrivalTime: '15:30',
            returnDepartureTime: '16:00',
            returnArrivalTime: '00:15',
            priceMultiplier: 0.6,
            hasLayovers: true,
        },
    ];

    options.forEach((option, index) => {
        const price = Math.round(roundTripBasePrice * option.priceMultiplier);

        const outboundDeparture = new Date(departureDate);
        const [outHour, outMin] = option.departureTime.split(':');
        outboundDeparture.setHours(parseInt(outHour ?? '0'), parseInt(outMin ?? '0'));

        const outboundArrival = new Date(departureDate);
        const [arrHour, arrMin] = option.arrivalTime.split(':');
        outboundArrival.setHours(parseInt(arrHour ?? '0'), parseInt(arrMin ?? '0'));

        const returnDeparture = new Date(returnDate);
        const [retDepHour, retDepMin] = option.returnDepartureTime.split(':');
        returnDeparture.setHours(parseInt(retDepHour ?? '0'), parseInt(retDepMin ?? '0'));

        const returnArrival = new Date(returnDate);
        const [retArrHour, retArrMin] = option.returnArrivalTime.split(':');
        returnArrival.setHours(parseInt(retArrHour ?? '0'), parseInt(retArrMin ?? '0'));

        // Handle next-day arrivals
        if (parseInt(retArrHour ?? '0') < parseInt(retDepHour ?? '0')) {
            returnArrival.setDate(returnArrival.getDate() + 1);
        }

        const flight: FlightData = {
            carrier: option.carrier?.name ?? 'Unknown',
            carrier_logo: option.carrier?.logo ?? '✈️',
            flight_number: `${option.carrier?.code ?? 'XX'}${1000 + index}`,
            outbound: {
                departure_airport: getAirportCode(from),
                departure_city: getCityName(from),
                departure_time: outboundDeparture.toISOString(),
                arrival_airport: getAirportCode(to),
                arrival_city: getCityName(to),
                arrival_time: outboundArrival.toISOString(),
                duration_minutes: option.hasLayovers ? 480 : 195,
                layovers: option.hasLayovers
                    ? [
                        {
                            airport: 'VIE',
                            city: 'Vienna',
                            duration_minutes: 90,
                        },
                    ]
                    : undefined,
            },
            return: {
                departure_airport: getAirportCode(to),
                departure_city: getCityName(to),
                departure_time: returnDeparture.toISOString(),
                arrival_airport: getAirportCode(from),
                arrival_city: getCityName(from),
                arrival_time: returnArrival.toISOString(),
                duration_minutes: option.hasLayovers ? 495 : 195,
                layovers: option.hasLayovers
                    ? [
                        {
                            airport: 'MUC',
                            city: 'Munich',
                            duration_minutes: 100,
                        },
                    ]
                    : undefined,
            },
            price,
            currency: 'EUR',
            booking_url: flightSearchUrl,
            total_duration_minutes: option.hasLayovers ? 975 : 390,
            has_layovers: option.hasLayovers,
        };

        flights.push(flight);
    });

    return flights;
}


function getAirportCode(cityCode: string): string {
    const codes: Record<string, string> = {
        PAR: 'CDG',
        BCN: 'BCN',
        AMS: 'AMS',
        ROM: 'FCO',
        LIS: 'LIS',
        PRG: 'PRG',
        BUD: 'BUD',
        BER: 'BER',
        LON: 'LON',
        BRU: 'BRU',
        MAD: 'MAD',
        NCE: 'NCE',
    };
    return codes[cityCode] || cityCode;
}

function getCityName(cityCode: string): string {
    const names: Record<string, string> = {
        PAR: 'Paris',
        BCN: 'Barcelona',
        AMS: 'Amsterdam',
        ROM: 'Rome',
        LIS: 'Lisbon',
        PRG: 'Prague',
        BUD: 'Budapest',
        BER: 'Berlin',
        LON: 'London',
        BRU: 'Brussels',
        MAD: 'Madrid',
        NCE: 'Nice',
    };
    return names[cityCode] || cityCode;
}

/**
 * Get the cheapest flight option
 */
export function getCheapestFlight(flights: FlightData[]): FlightData {
    return flights.reduce((cheapest, current) =>
        current.price < cheapest.price ? current : cheapest,
    );
}

/**
 * Get flights within a budget
 */
export function getFlightsWithinBudget(
    flights: FlightData[],
    maxBudget: number,
): FlightData[] {
    return flights
        .filter((f) => f.price <= maxBudget)
        .sort((a, b) => a.price - b.price);
}
