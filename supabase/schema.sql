create table if not exists public.passengers(
id UUID primary key references auth.users(id) ON DELETE CASCADE,
full_name TEXT,
ic_number text unique,
email text,
phone_number text not null,
category text not null default 'Adult'
 CHECK (category IN ('Adult','Kid','Senior Citizen'))
);

create table if not exists public.trains (
id UUID DEFAULT gen_random_uuid() PRIMARY key,
train_name text not null,
train_number text not null,
train_type text not null,
total_seats text,
created_at timestamptz default now()
);

create table if not exists public.schedules(
id uuid default gen_random_uuid() primary key,
train_id uuid not null references public.trains(id) ON DELETE CASCADE,
origin_station TEXT NOT NULL,
destination_station TEXT NOT NULL,
departure_time TIMESTAMPTZ NOT NULL,
arrival_time TIMESTAMPTZ NOT NULL,
price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
created_at TIMESTAMPTZ DEFAULT NOW(),
CHECK (arrival_time > departure_time)
);

CREATE TABLE IF NOT EXISTS public.bookings (
id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
passenger_id UUID NOT NULL REFERENCES public.passengers(id) ON DELETE CASCADE,
schedule_id UUID NOT NULL REFERENCES public.schedules(id) ON DELETE CASCADE,
seat_number INT NOT NULL CHECK (seat_number > 0),
final_price NUMERIC(10, 2) NOT NULL CHECK (final_price >= 0),
status TEXT NOT NULL DEFAULT 'confirmed'
CHECK (status IN ('confirmed', 'cancelled')),
created_at TIMESTAMPTZ DEFAULT NOW(),
UNIQUE(schedule_id, seat_number) -- Prevents double booking the same seat
);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
INSERT INTO public.passengers (id, email, full_name)
VALUES (
NEW.id,
NEW.email,
COALESCE(NEW.raw_user_meta_data->>'full_name', '')
)
ON CONFLICT (id) DO NOTHING;
 RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


