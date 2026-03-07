/*
 * -------------------------------------------------------
 * Travel Planner Schema
 * Schema for the budget-centered travel planner feature
 * -------------------------------------------------------
 */

-- =====================================================
-- Table: destinations
-- Stores available travel destinations with metadata
-- =====================================================
create table if not exists public.destinations (
    id uuid unique not null default extensions.uuid_generate_v4(),
    name varchar(255) not null,
    country varchar(100) not null,
    city_code varchar(10) not null, -- IATA code or custom code
    average_cost_per_day numeric(10, 2) not null, -- in EUR
    season_multiplier jsonb not null default '{
        "high": 1.5,
        "medium": 1.0,
        "low": 0.7
    }'::jsonb,
    best_months integer[] not null default '{}', -- Array of month numbers (1-12)
    popular_neighborhoods jsonb not null default '[]'::jsonb,
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now(),
    primary key (id)
);

comment on table public.destinations is 'Available travel destinations with pricing and seasonal data';
comment on column public.destinations.season_multiplier is 'Price multipliers for high/medium/low seasons';
comment on column public.destinations.best_months is 'Array of best months to visit (1=Jan, 12=Dec)';
comment on column public.destinations.popular_neighborhoods is 'List of popular neighborhoods with vibe scores';

-- Enable RLS
alter table public.destinations enable row level security;

-- Policy: Anyone authenticated can read destinations
create policy destinations_read on public.destinations 
    for select 
    to authenticated 
    using (true);

-- Grant permissions
grant select on public.destinations to authenticated, service_role;

-- =====================================================
-- Table: trips
-- Stores user trip planning sessions
-- =====================================================
create table if not exists public.trips (
    id uuid unique not null default extensions.uuid_generate_v4(),
    user_id uuid not null references auth.users on delete cascade,
    destination_id uuid references public.destinations on delete set null,
    budget_total numeric(10, 2) not null,
    start_date date not null,
    end_date date not null,
    travel_with varchar(20) not null check (travel_with in ('family', 'friends', 'couple', 'solo')),
    vibe varchar(20) not null check (vibe in ('adventure', 'relaxed', 'party', 'culture', 'foodie')),
    preferences jsonb not null default '{}'::jsonb, -- Stores yes/no question responses
    status varchar(20) not null default 'draft' check (status in ('draft', 'planned', 'booked', 'completed', 'cancelled')),
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now(),
    primary key (id)
);

comment on table public.trips is 'User trip planning sessions';
comment on column public.trips.preferences is 'JSON object storing user preference responses (e.g., {"central_location": true, "early_flights": false})';
comment on column public.trips.status is 'Current status of the trip';

-- Enable RLS
alter table public.trips enable row level security;

-- Policy: Users can only access their own trips
create policy trips_read on public.trips 
    for select 
    to authenticated 
    using (auth.uid() = user_id);

create policy trips_insert on public.trips 
    for insert 
    to authenticated 
    with check (auth.uid() = user_id);

create policy trips_update on public.trips 
    for update 
    to authenticated 
    using (auth.uid() = user_id)
    with check (auth.uid() = user_id);

create policy trips_delete on public.trips 
    for delete 
    to authenticated 
    using (auth.uid() = user_id);

-- Grant permissions
grant select, insert, update, delete on public.trips to authenticated, service_role;

-- =====================================================
-- Table: trip_combos
-- Stores generated travel combinations (flight + hotel + activities)
-- =====================================================
create table if not exists public.trip_combos (
    id uuid unique not null default extensions.uuid_generate_v4(),
    trip_id uuid not null references public.trips on delete cascade,
    combo_rank integer not null default 1, -- 1 = best, 2 = alternative, etc.
    
    -- Flight data
    flight_data jsonb not null, -- Stores flight details (carrier, departure, arrival, price, etc.)
    
    -- Accommodation data
    accommodation_data jsonb not null, -- Stores hotel/airbnb details (name, type, location, price, rating, etc.)
    
    -- Budget breakdown
    budget_transport numeric(10, 2) not null,
    budget_accommodation numeric(10, 2) not null,
    budget_activities numeric(10, 2) not null,
    budget_total numeric(10, 2) not null,
    
    -- Time on destination
    arrival_time timestamp with time zone not null,
    departure_time timestamp with time zone not null,
    hours_on_destination numeric(5, 1) not null, -- Calculated real hours on destination
    
    -- Neighborhood score
    neighborhood_vibe varchar(50) not null, -- e.g., "lively", "calm", "nightlife", "family-friendly"
    neighborhood_match_score integer not null check (neighborhood_match_score between 0 and 100),
    
    created_at timestamp with time zone default now(),
    primary key (id)
);

comment on table public.trip_combos is 'Generated travel combinations with flight, accommodation, and budget breakdown';
comment on column public.trip_combos.combo_rank is 'Ranking of this combo (1 = best option)';
comment on column public.trip_combos.flight_data is 'Complete flight details including carrier, times, layovers, booking link';
comment on column public.trip_combos.accommodation_data is 'Complete accommodation details including type, location, amenities, booking link';
comment on column public.trip_combos.neighborhood_match_score is 'How well the neighborhood matches the user profile (0-100)';

-- Enable RLS
alter table public.trip_combos enable row level security;

-- Policy: Users can only access combos of their own trips
create policy trip_combos_read on public.trip_combos 
    for select 
    to authenticated 
    using (
        trip_id in (
            select id from public.trips where user_id = auth.uid()
        )
    );

create policy trip_combos_insert on public.trip_combos 
    for insert 
    to authenticated 
    with check (
        trip_id in (
            select id from public.trips where user_id = auth.uid()
        )
    );

-- Grant permissions
grant select, insert, delete on public.trip_combos to authenticated, service_role;

-- =====================================================
-- Table: activities
-- Stores recommended activities for destinations
-- =====================================================
create table if not exists public.activities (
    id uuid unique not null default extensions.uuid_generate_v4(),
    destination_id uuid not null references public.destinations on delete cascade,
    name varchar(255) not null,
    description text,
    category varchar(50) not null, -- e.g., "museum", "tour", "nightlife", "food", "outdoor", "free"
    price numeric(10, 2) not null default 0, -- 0 for free activities
    duration_minutes integer, -- Estimated duration
    vibe_tags varchar(20)[] not null default '{}', -- Array matching vibe types: adventure, relaxed, party, culture, foodie
    booking_url text,
    rating numeric(3, 2), -- 0.00 to 5.00
    neighborhood varchar(100),
    is_free boolean not null default false,
    created_at timestamp with time zone default now(),
    primary key (id)
);

comment on table public.activities is 'Recommended activities for each destination';
comment on column public.activities.vibe_tags is 'Array of vibes this activity matches (adventure, relaxed, party, culture, foodie)';
comment on column public.activities.is_free is 'True if this is a free activity';

-- Enable RLS
alter table public.activities enable row level security;

-- Policy: Anyone authenticated can read activities
create policy activities_read on public.activities 
    for select 
    to authenticated 
    using (true);

-- Grant permissions
grant select on public.activities to authenticated, service_role;

-- =====================================================
-- Table: trip_activities
-- Junction table linking trips to selected activities
-- =====================================================
create table if not exists public.trip_activities (
    id uuid unique not null default extensions.uuid_generate_v4(),
    trip_combo_id uuid not null references public.trip_combos on delete cascade,
    activity_id uuid not null references public.activities on delete cascade,
    is_recommended boolean not null default true, -- true = auto-recommended, false = user added
    created_at timestamp with time zone default now(),
    primary key (id),
    unique(trip_combo_id, activity_id)
);

comment on table public.trip_activities is 'Links trip combos to recommended/selected activities';

-- Enable RLS
alter table public.trip_activities enable row level security;

-- Policy: Users can only access activities of their own trip combos
create policy trip_activities_read on public.trip_activities 
    for select 
    to authenticated 
    using (
        trip_combo_id in (
            select tc.id from public.trip_combos tc
            join public.trips t on tc.trip_id = t.id
            where t.user_id = auth.uid()
        )
    );

create policy trip_activities_insert on public.trip_activities 
    for insert 
    to authenticated 
    with check (
        trip_combo_id in (
            select tc.id from public.trip_combos tc
            join public.trips t on tc.trip_id = t.id
            where t.user_id = auth.uid()
        )
    );

create policy trip_activities_delete on public.trip_activities 
    for delete 
    to authenticated 
    using (
        trip_combo_id in (
            select tc.id from public.trip_combos tc
            join public.trips t on tc.trip_id = t.id
            where t.user_id = auth.uid()
        )
    );

-- Grant permissions
grant select, insert, delete on public.trip_activities to authenticated, service_role;

-- =====================================================
-- Indexes for performance
-- =====================================================
create index if not exists idx_trips_user_id on public.trips(user_id);
create index if not exists idx_trips_destination_id on public.trips(destination_id);
create index if not exists idx_trips_dates on public.trips(start_date, end_date);
create index if not exists idx_trip_combos_trip_id on public.trip_combos(trip_id);
create index if not exists idx_activities_destination_id on public.activities(destination_id);
create index if not exists idx_activities_vibe_tags on public.activities using gin(vibe_tags);
create index if not exists idx_trip_activities_combo_id on public.trip_activities(trip_combo_id);

-- =====================================================
-- Triggers for updated_at timestamps
-- =====================================================
create or replace function kit.handle_updated_at() returns trigger as $$
begin
    new.updated_at = now();
    return new;
end;
$$ language plpgsql;

create trigger destinations_updated_at before update on public.destinations
    for each row execute function kit.handle_updated_at();

create trigger trips_updated_at before update on public.trips
    for each row execute function kit.handle_updated_at();
