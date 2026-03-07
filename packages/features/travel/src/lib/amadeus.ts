import { FlightData } from '@kit/shared/types/trip';

/**
 * Server-side client for the Amadeus Flight Offers Search API
 * Documentation: https://developers.amadeus.com/self-service/category/flights/api-doc/flight-offers-search
 */

const AMADEUS_API_URL = 'https://test.api.amadeus.com'; // Using test environment for development

// In-memory token cache to avoid requesting a new token for every search
// (Amadeus tokens are typically valid for 30 minutes)
let cachedToken: string | null = null;
let tokenExpirationTime = 0;

/**
 * Authenticates with Amadeus and returns a Bearer token.
 */
async function getAmadeusToken(): Promise<string> {
    const clientId = process.env.AMADEUS_CLIENT_ID;
    const clientSecret = process.env.AMADEUS_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
        throw new Error('Missing Amadeus API credentials in environment variables.');
    }

    // Return cached token if still valid (with a 60-second buffer)
    if (cachedToken && Date.now() < tokenExpirationTime - 60000) {
        return cachedToken;
    }

    const params = new URLSearchParams();
    params.append('grant_type', 'client_credentials');
    params.append('client_id', clientId);
    params.append('client_secret', clientSecret);

    console.log('[Amadeus] Requesting new access token...');
    
    const response = await fetch(`${AMADEUS_API_URL}/v1/security/oauth2/token`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params,
        cache: 'no-store',
    });

    if (!response.ok) {
        const errorData = await response.text();
        console.error('[Amadeus] Auth Error:', errorData);
        throw new Error(`Failed to authenticate with Amadeus: ${response.statusText}`);
    }

    const data = await response.json();
    cachedToken = data.access_token;
    // expires_in is in seconds
    tokenExpirationTime = Date.now() + data.expires_in * 1000;

    return cachedToken as string;
}

export interface AmadeusSearchParams {
    originLocationCode: string; // IATA code (e.g., 'PAR')
    destinationLocationCode: string; // IATA code (e.g., 'BCN')
    departureDate: string; // YYYY-MM-DD
    returnDate: string; // YYYY-MM-DD
    adults?: number;
    maxPrice?: number;
    maxResults?: number;
}

/**
 * Searches for real flights matching the criteria and formats them to the Explora FlightData schema.
 */
export async function searchRealFlights(params: AmadeusSearchParams): Promise<FlightData[]> {
    try {
        const token = await getAmadeusToken();

        const url = new URL(`${AMADEUS_API_URL}/v2/shopping/flight-offers`);
        url.searchParams.append('originLocationCode', params.originLocationCode);
        url.searchParams.append('destinationLocationCode', params.destinationLocationCode);
        url.searchParams.append('departureDate', params.departureDate);
        url.searchParams.append('returnDate', params.returnDate);
        url.searchParams.append('adults', (params.adults || 2).toString()); // Explora defaults to pairs often
        
        // Amadeus maxPrice must be an integer (euro/dollar amount generally, depending on currency).
        // It's applied to the total price for all passenger combined.
        if (params.maxPrice) {
            url.searchParams.append('maxPrice', Math.floor(params.maxPrice).toString());
        }
        
        url.searchParams.append('max', (params.maxResults || 5).toString());
        url.searchParams.append('currencyCode', 'EUR');

        console.log(`[Amadeus] Searching flights: ${params.originLocationCode} -> ${params.destinationLocationCode}`);

        const response = await fetch(url.toString(), {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${token}`,
            },
            // Don't strongly cache flight prices as they change rapidly
            next: { revalidate: 3600 }, 
        });

        if (!response.ok) {
             const errorData = await response.text();
             console.error('[Amadeus] Search API Error:', errorData);
             throw new Error(`Amadeus Search API returned ${response.status}`);
        }

        const data = await response.json();
        const dictionaries = data.dictionaries;

        return data.data.map((offer: any, index: number): FlightData => {
            // Outbound is always itinerary 0, Return is itinerary 1
            const outboundItinerary = offer.itineraries[0];
            const returnItinerary = offer.itineraries[1];

            // Helper to extract data from an itinerary
            const extractLegData = (itinerary: any) => {
                const segments = itinerary.segments;
                const firstSegment = segments[0];
                const lastSegment = segments[segments.length - 1];

                // Extract airlines from dictionary
                const carrierCode = firstSegment.carrierCode;
                const carrierName = dictionaries.carriers[carrierCode] || carrierCode;

                const durationMinutes = parseAmadeusDuration(itinerary.duration);
                
                const layovers = segments.length > 1 
                    ? segments.slice(0, -1).map((seg: any) => ({
                        airport: seg.arrival.iataCode,
                        city: seg.arrival.iataCode, // Dictionary might have city name, using code for fallback
                        duration_minutes: 0 // Simplification: actual layover time requires comparing seg[n].arrival and seg[n+1].departure
                      }))
                    : undefined;

                return {
                    departure_airport: firstSegment.departure.iataCode,
                    departure_city: firstSegment.departure.iataCode,
                    departure_time: firstSegment.departure.at,
                    arrival_airport: lastSegment.arrival.iataCode,
                    arrival_city: lastSegment.arrival.iataCode,
                    arrival_time: lastSegment.arrival.at,
                    duration_minutes: durationMinutes,
                    layovers,
                    carrierCode,
                    carrierName,
                    flightNumber: firstSegment.number
                };
            };

            const outbound = extractLegData(outboundItinerary);
            const returnLeg = extractLegData(returnItinerary);

            const hasLayovers = outboundItinerary.segments.length > 1 || returnItinerary.segments.length > 1;

            return {
                carrier: outbound.carrierName,
                carrier_logo: '✈️', // Can be enhanced later based on carrier code
                flight_number: `${outbound.carrierCode}${outbound.flightNumber}`,
                outbound: {
                    departure_airport: outbound.departure_airport,
                    departure_city: outbound.departure_city,
                    departure_time: outbound.departure_time,
                    arrival_airport: outbound.arrival_airport,
                    arrival_city: outbound.arrival_city,
                    arrival_time: outbound.arrival_time,
                    duration_minutes: outbound.duration_minutes,
                    layovers: outbound.layovers
                },
                return: {
                    departure_airport: returnLeg.departure_airport,
                    departure_city: returnLeg.departure_city,
                    departure_time: returnLeg.departure_time,
                    arrival_airport: returnLeg.arrival_airport,
                    arrival_city: returnLeg.arrival_city,
                    arrival_time: returnLeg.arrival_time,
                    duration_minutes: returnLeg.duration_minutes,
                    layovers: returnLeg.layovers
                },
                price: parseFloat(offer.price.total),
                currency: offer.price.currency,
                // Direct the user to Skyscanner search for this specific route and date
                booking_url: `https://www.skyscanner.fr/transport/vols/${outbound.departure_airport}/${outbound.arrival_airport}/${params.departureDate.replace(/-/g, '')}/${params.returnDate.replace(/-/g, '')}/?adultsv2=${params.adults}&currency=EUR`,
                total_duration_minutes: outbound.duration_minutes + returnLeg.duration_minutes,
                has_layovers: hasLayovers
            };
        });

    } catch (error) {
        console.error('[Amadeus] Failed to fetch flights:', error);
        return []; // Return empty array on failure so fallback logic can kick in
    }
}

/**
 * Parses Amadeus duration strings like "PT2H30M" or "PT14H5M" into total minutes.
 */
function parseAmadeusDuration(durationStr: string): number {
    let hours = 0;
    let minutes = 0;

    const timeStr = durationStr.replace('PT', '');
    const hourMatch = timeStr.match(/(\d+)H/);
    const minMatch = timeStr.match(/(\d+)M/);

    if (hourMatch) hours = parseInt(hourMatch[1] ?? '0', 10);
    if (minMatch) minutes = parseInt(minMatch[1] ?? '0', 10);

    return hours * 60 + minutes;
}

export interface AmadeusHotelSearchParams {
    cityCode: string; // IATA code (e.g., 'PAR')
    checkInDate: string; // YYYY-MM-DD
    checkOutDate: string; // YYYY-MM-DD
    adults?: number;
    maxPricePerNight?: number;
}

/**
 * Searches for real hotels matching the criteria and formats them to the Explora AccommodationData schema.
 */
export async function searchRealHotels(params: AmadeusHotelSearchParams): Promise<import('@kit/shared').AccommodationData[]> {
    try {
        const token = await getAmadeusToken();

        // 1. Get Hotel IDs for the city (limit to 10 to keep the second request fast)
        const hotelListUrl = new URL(`${AMADEUS_API_URL}/v1/reference-data/locations/hotels/by-city`);
        hotelListUrl.searchParams.append('cityCode', params.cityCode);
        hotelListUrl.searchParams.append('radius', '10'); // Expand to 10km to catch cheaper suburban options
        hotelListUrl.searchParams.append('radiusUnit', 'KM');
        hotelListUrl.searchParams.append('ratings', '2,3,4'); // Specifically look for budget/mid-range (2-4 stars)

        const hotelListRes = await fetch(hotelListUrl.toString(), {
            headers: { Authorization: `Bearer ${token}` },
            next: { revalidate: 86400 } // Cache city hotels list for 24h as it Rarely changes
        });

        if (!hotelListRes.ok) {
            console.error('[Amadeus Hotels] List Error:', await hotelListRes.text());
            return [];
        }

        const hotelListData = await hotelListRes.json();
        if (!hotelListData.data || hotelListData.data.length === 0) return [];

        // Take top 10 hotels to query offers for (increased from 5 to find cheaper options)
        const hotelIds = hotelListData.data.slice(0, 10).map((h: any) => h.hotelId).join(',');

        // 2. Get Offers for those Hotel IDs
        const offersUrl = new URL(`${AMADEUS_API_URL}/v3/shopping/hotel-offers`);
        offersUrl.searchParams.append('hotelIds', hotelIds);
        offersUrl.searchParams.append('checkInDate', params.checkInDate);
        offersUrl.searchParams.append('checkOutDate', params.checkOutDate);
        offersUrl.searchParams.append('adults', (params.adults || 2).toString());
        offersUrl.searchParams.append('currency', 'EUR');

        console.log(`[Amadeus Hotels] Searching offers for hotels in ${params.cityCode}...`);

        const offersRes = await fetch(offersUrl.toString(), {
            headers: { Authorization: `Bearer ${token}` },
            next: { revalidate: 3600 } // Prices change, cache 1 hour
        });

        if (!offersRes.ok) {
            console.error('[Amadeus Hotels] Offers Error:', await offersRes.text());
            return [];
        }

        const offersData = await offersRes.json();
        if (!offersData.data) return [];

        // Calculate nights
        const checkIn = new Date(params.checkInDate);
        const checkOut = new Date(params.checkOutDate);
        const nights = Math.max(1, Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24)));

        // 3. Map to Explora Schema
        const accommodations = offersData.data.map((hotelOffer: any): import('@kit/shared').AccommodationData | null => {
            const hotel = hotelOffer.hotel;
            if (!hotelOffer.offers || hotelOffer.offers.length === 0) return null;
            
            // Get cheapest offer
            const bestOffer = hotelOffer.offers.sort((a: any, b: any) => 
                parseFloat(a.price.total) - parseFloat(b.price.total)
            )[0];

            const total = parseFloat(bestOffer.price.total);
            const pricePerNight = total / nights;

            if (params.maxPricePerNight && pricePerNight > params.maxPricePerNight) return null;

            return {
                name: hotel.name,
                type: 'hotel',
                rating: 4.0, // Amadeus v3 doesn't easily return user rating, default to 4 for real hotels
                neighborhood: 'Centre-ville', // Approximation
                price_per_night: pricePerNight,
                total_price: total,
                currency: bestOffer.price.currency || 'EUR',
                review_count: 150, // Mock fallback
                amenities: ['Wi-Fi', 'Climatisation'], // Mock fallback
                address: 'Centre-ville', // Mock fallback
                distance_to_center_km: 2.5, // Mock fallback
                nearby_transit: [], // Mock fallback
                // Direct user to Booking.com search
                booking_url: `https://www.booking.com/searchresults.fr.html?ss=${encodeURIComponent(hotel.name + ' ' + params.cityCode)}&checkin=${params.checkInDate}&checkout=${params.checkOutDate}&group_adults=${params.adults || 2}`,
                images: ['https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=1000'], // Generic fallback
            };
        }).filter(Boolean) as import('@kit/shared').AccommodationData[];

        return accommodations;
    } catch (error) {
        console.error('[Amadeus Hotels] Failed to fetch hotels:', error);
        return [];
    }
}
