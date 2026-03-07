/**
 * Core types for the budget-centered travel planner
 */

// =====================================================
// Enums and Constants
// =====================================================

export const TRAVEL_WITH_OPTIONS = ['family', 'friends', 'couple', 'solo'] as const;
export type TravelWith = typeof TRAVEL_WITH_OPTIONS[number];

export const VIBE_OPTIONS = ['adventure', 'relaxed', 'party', 'culture', 'foodie'] as const;
export type Vibe = typeof VIBE_OPTIONS[number];

export const TRIP_STATUS_OPTIONS = ['draft', 'planned', 'booked', 'completed', 'cancelled'] as const;
export type TripStatus = typeof TRIP_STATUS_OPTIONS[number];

export const ACTIVITY_CATEGORIES = [
  'museum',
  'tour',
  'nightlife',
  'food',
  'outdoor',
  'free',
  'entertainment',
  'shopping',
] as const;
export type ActivityCategory = typeof ACTIVITY_CATEGORIES[number];

export const NEIGHBORHOOD_VIBES = [
  'lively',
  'calm',
  'nightlife',
  'family-friendly',
  'touristy',
  'residential',
  'cultural',
  'hipster',
] as const;
export type NeighborhoodVibe = typeof NEIGHBORHOOD_VIBES[number];

// =====================================================
// Database Table Types
// =====================================================

export interface Destination {
  id: string;
  name: string;
  country: string;
  city_code: string;
  average_cost_per_day: number;
  season_multiplier: {
    high: number;
    medium: number;
    low: number;
  };
  best_months: number[];
  popular_neighborhoods: NeighborhoodData[];
  created_at: string;
  updated_at: string;
}

export interface NeighborhoodData {
  name: string;
  vibe: NeighborhoodVibe;
  avg_price_level: 1 | 2 | 3 | 4 | 5; // 1 = budget, 5 = luxury
  bar_density: number; // bars per km²
  restaurant_density: number;
  attraction_density: number;
}

export interface Trip {
  id: string;
  user_id: string;
  destination_id: string | null;
  budget_total: number;
  start_date: string; // ISO date string
  end_date: string; // ISO date string
  travel_with: TravelWith;
  vibe: Vibe;
  preferences: TripPreferences;
  status: TripStatus;
  created_at: string;
  updated_at: string;
}

export interface TripPreferences {
  central_location?: boolean;
  early_late_flights_ok?: boolean;
  include_paid_activities?: boolean;
  comfort_over_price?: boolean;
  prefer_local_experience?: boolean;
  [key: string]: boolean | undefined; // Allow custom preferences
}

export interface TripCombo {
  id: string;
  trip_id: string;
  combo_rank: number;
  flight_data: FlightData;
  accommodation_data: AccommodationData;
  budget_transport: number;
  budget_accommodation: number;
  budget_activities: number;
  budget_total: number;
  arrival_time: string; // ISO datetime
  departure_time: string; // ISO datetime
  hours_on_destination: number;
  neighborhood_vibe: NeighborhoodVibe;
  neighborhood_match_score: number; // 0-100
  created_at: string;
}

export interface Activity {
  id: string;
  destination_id: string;
  name: string;
  description: string | null;
  category: ActivityCategory;
  price: number;
  duration_minutes: number | null;
  vibe_tags: Vibe[];
  booking_url: string | null;
  rating: number | null;
  neighborhood: string | null;
  is_free: boolean;
  created_at: string;
}

export interface TripActivity {
  id: string;
  trip_combo_id: string;
  activity_id: string;
  is_recommended: boolean;
  created_at: string;
}

// =====================================================
// Nested/Complex Types
// =====================================================

export interface FlightData {
  carrier: string;
  carrier_logo?: string;
  flight_number: string;
  
  // Outbound
  outbound: FlightLeg;
  
  // Return
  return: FlightLeg;
  
  // Pricing
  price: number;
  currency: string;
  
  // Booking
  booking_url: string;
  
  // Metadata
  total_duration_minutes: number;
  has_layovers: boolean;
}

export interface FlightLeg {
  departure_airport: string;
  departure_city: string;
  departure_time: string; // ISO datetime
  arrival_airport: string;
  arrival_city: string;
  arrival_time: string; // ISO datetime
  duration_minutes: number;
  layovers?: Layover[];
}

export interface Layover {
  airport: string;
  city: string;
  duration_minutes: number;
}

export interface AccommodationData {
  name: string;
  type: 'hotel' | 'hostel' | 'airbnb' | 'apartment' | 'guesthouse';
  address: string;
  neighborhood: string;
  
  // Pricing
  price_per_night: number;
  total_price: number;
  currency: string;
  
  // Rating
  rating: number; // 0-5
  review_count: number;
  
  // Amenities
  amenities: string[];
  
  // Booking
  booking_url: string;
  
  // Images
  images?: string[];
  thumbnail?: string;
  
  // Location details
  distance_to_center_km: number;
  nearby_transit: string[];
}

// =====================================================
// Computed/Helper Types
// =====================================================

export interface BudgetAllocation {
  transport_percentage: number;
  accommodation_percentage: number;
  activities_percentage: number;
  transport_amount: number;
  accommodation_amount: number;
  activities_amount: number;
  total: number;
}

export interface CompromiseOption {
  id: string;
  type: 'reduce_duration' | 'change_accommodation' | 'change_destination' | 'adjust_flights' | 'reduce_activities';
  title: string;
  description: string;
  impact: string; // User-friendly description of what changes
  savings?: number; // How much budget this frees up
  new_budget_allocation?: BudgetAllocation;
}

export interface TripWithCombos extends Trip {
  combos: TripComboWithActivities[];
  destination?: Destination;
}

export interface TripComboWithActivities extends TripCombo {
  activities: Activity[];
}

// =====================================================
// API Request/Response Types
// =====================================================

export interface GenerateTripRequest {
  budget: number;
  start_date: string;
  end_date: string;
  destination?: string; // Optional destination name or code
  travel_with: TravelWith;
  vibe: Vibe;
  preferences: TripPreferences;
}

export interface GenerateTripResponse {
  trip_id: string;
  combos: TripComboWithActivities[];
  requires_compromise: boolean;
  compromise_options?: CompromiseOption[];
}

export interface AdjustTripRequest {
  trip_id: string;
  accepted_compromises: string[]; // Array of CompromiseOption IDs
}

export interface AdjustTripResponse {
  trip_id: string;
  combos: TripComboWithActivities[];
  budget_allocation: BudgetAllocation;
}

// =====================================================
// UI Component Props Types
// =====================================================

export interface TripInputFormData {
  budget: number;
  start_date: Date;
  end_date: Date;
  destination?: string;
  travel_with?: TravelWith;
  vibe?: Vibe;
  preferences: TripPreferences;
}

export interface QuestionFlowStep {
  id: string;
  question: string;
  preference_key: keyof TripPreferences;
  explanation?: string;
}

export interface NeighborhoodScore {
  vibe: NeighborhoodVibe;
  match_score: number; // 0-100
  recommendation: string; // User-friendly text
  icon: string; // Emoji or icon identifier
}
