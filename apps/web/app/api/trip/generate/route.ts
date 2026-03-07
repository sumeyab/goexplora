import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import {
    generateTripCombos,
    type TripGeneratorParams,
} from '@kit/travel';

/**
 * API Route: POST /api/trip/generate
 * 
 * Generates trip combos based on budget, dates, and preferences
 */

// Request validation schema
const GenerateTripSchema = z.object({
    budget: z.number().min(100).max(10000),
    origin_city: z.string().default('LON'),
    start_date: z.string().datetime(),
    end_date: z.string().datetime(),
    destination_code: z.string().optional(),
    travel_with: z.enum(['family', 'friends', 'couple', 'solo']),
    vibe: z.enum(['adventure', 'relaxed', 'party', 'culture', 'foodie']),
    accommodation_types: z.array(z.enum(['hotel', 'hostel', 'airbnb'])).optional().default(['hotel', 'hostel', 'airbnb']),
    priorities: z.object({
        top_priority: z.enum(['accommodation', 'location', 'flight_price', 'activities']).optional().default('accommodation'),
        prefer_direct_flights: z.boolean().optional().default(false),
    }).optional().default({}),
    preferences: z
        .object({
            central_location: z.boolean().optional(),
            early_late_flights_ok: z.boolean().optional(),
            include_paid_activities: z.boolean().optional(),
            comfort_over_price: z.boolean().optional(),
            prefer_local_experience: z.boolean().optional(),
        })
        .optional()
        .default({}),
});

export async function POST(request: NextRequest) {
    try {
        // Parse and validate request body
        const body = await request.json();
        const validatedData = GenerateTripSchema.parse(body);

        // Convert dates to Date objects
        const startDate = new Date(validatedData.start_date);
        const endDate = new Date(validatedData.end_date);

        // Validate dates
        if (startDate >= endDate) {
            return NextResponse.json(
                {
                    error: 'La date de départ doit être avant la date de retour',
                    code: 'INVALID_DATES',
                },
                { status: 400 },
            );
        }

        const now = new Date();
        if (startDate < now) {
            return NextResponse.json(
                {
                    error: 'La date de départ doit être dans le futur',
                    code: 'PAST_DATE',
                },
                { status: 400 },
            );
        }

        // Calculate trip duration
        const tripDurationDays = Math.ceil(
            (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24),
        );

        if (tripDurationDays < 2) {
            return NextResponse.json(
                {
                    error: 'La durée minimale du voyage est de 2 jours',
                    code: 'TRIP_TOO_SHORT',
                },
                { status: 400 },
            );
        }

        if (tripDurationDays > 30) {
            return NextResponse.json(
                {
                    error: 'La durée maximale du voyage est de 30 jours',
                    code: 'TRIP_TOO_LONG',
                },
                { status: 400 },
            );
        }

        // Generate trip combos
        const params: TripGeneratorParams = {
            budget: validatedData.budget,
            originCity: validatedData.origin_city,
            startDate,
            endDate,
            destinationCode: validatedData.destination_code,
            travelWith: validatedData.travel_with,
            vibe: validatedData.vibe,
            accommodationTypes: validatedData.accommodation_types,
            priorities: validatedData.priorities,
            preferences: validatedData.preferences,
        };

        const result = await generateTripCombos(params);

        // Return response
        return NextResponse.json(
            {
                success: true,
                data: result,
            },
            { status: 200 },
        );
    } catch (error) {
        console.error('[API] Trip generation error:', error);

        // Handle validation errors
        if (error instanceof z.ZodError) {
            return NextResponse.json(
                {
                    error: 'Données invalides',
                    code: 'VALIDATION_ERROR',
                    details: error.errors,
                },
                { status: 400 },
            );
        }

        // Handle other errors
        return NextResponse.json(
            {
                error: `Erreur: ${error instanceof Error ? error.message : String(error)}`,
                code: 'GENERATION_ERROR',
            },
            { status: 500 },
        );
    }
}
