-- The Secret Santa Club — Initial PostgreSQL Schema
-- Run in Supabase SQL Editor or via Supabase CLI migrations

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Events
CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 2 AND 120),
  slug TEXT NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]+$'),
  description TEXT NOT NULL DEFAULT '',
  admin_name TEXT NOT NULL CHECK (char_length(admin_name) BETWEEN 1 AND 80),
  admin_token_hash TEXT NOT NULL,
  event_date TIMESTAMPTZ NOT NULL,
  exchange_date TIMESTAMPTZ NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'UTC',
  currency TEXT NOT NULL DEFAULT 'USD' CHECK (char_length(currency) BETWEEN 1 AND 8),
  minimum_budget NUMERIC(10, 2) NOT NULL DEFAULT 15 CHECK (minimum_budget >= 0),
  maximum_budget NUMERIC(10, 2) NOT NULL DEFAULT 50 CHECK (maximum_budget >= minimum_budget),
  wishlist_deadline TIMESTAMPTZ,
  welcome_message TEXT NOT NULL DEFAULT 'Ho Ho Ho! Welcome to our Christmas celebration. Make a wish and spread some magic!',
  cover_image TEXT,
  visibility TEXT NOT NULL DEFAULT 'link_only' CHECK (visibility IN ('public', 'link_only')),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('draft', 'open', 'closed', 'completed')),
  draw_status TEXT NOT NULL DEFAULT 'pending' CHECK (draw_status IN ('pending', 'completed', 'revealed', 'needs_redraw')),
  draw_completed_at TIMESTAMPTZ,
  reveal_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_events_slug ON public.events(slug);
CREATE INDEX IF NOT EXISTS idx_events_status ON public.events(status);

-- 2. Participants
CREATE TABLE IF NOT EXISTS public.participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL CHECK (char_length(display_name) BETWEEN 1 AND 80),
  avatar TEXT NOT NULL DEFAULT '🎄',
  participant_token_hash TEXT NOT NULL,
  wishlist_completed BOOLEAN NOT NULL DEFAULT FALSE,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_active_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'removed'))
);

CREATE INDEX IF NOT EXISTS idx_participants_event_id ON public.participants(event_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_participants_unique_active_name
  ON public.participants(event_id, LOWER(display_name))
  WHERE status = 'active';

-- 3. Wishlist Items
CREATE TABLE IF NOT EXISTS public.wishlist_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  participant_id UUID NOT NULL REFERENCES public.participants(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 1 AND 140),
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT,
  product_url TEXT,
  category TEXT NOT NULL DEFAULT 'Other',
  estimated_price NUMERIC(10, 2) CHECK (estimated_price IS NULL OR estimated_price >= 0),
  priority TEXT NOT NULL DEFAULT 'nice_to_have' CHECK (priority IN ('must_have', 'nice_to_have')),
  position INTEGER NOT NULL DEFAULT 0,
  is_flagged BOOLEAN NOT NULL DEFAULT FALSE,
  flag_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_wishlist_items_event_id ON public.wishlist_items(event_id);
CREATE INDEX IF NOT EXISTS idx_wishlist_items_participant_id ON public.wishlist_items(participant_id);
CREATE INDEX IF NOT EXISTS idx_wishlist_items_category ON public.wishlist_items(event_id, category);

-- 4. Santa Draws
CREATE TABLE IF NOT EXISTS public.santa_draws (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('completed', 'reset')),
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  algorithm_version TEXT NOT NULL DEFAULT 'csprng-derangement-v1',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_santa_draws_event_id ON public.santa_draws(event_id);

-- 5. Santa Assignments (strictly protected; never exposed publicly)
CREATE TABLE IF NOT EXISTS public.santa_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  giver_participant_id UUID NOT NULL REFERENCES public.participants(id) ON DELETE CASCADE,
  receiver_participant_id UUID NOT NULL REFERENCES public.participants(id) ON DELETE CASCADE,
  draw_id UUID NOT NULL REFERENCES public.santa_draws(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (giver_participant_id <> receiver_participant_id),
  UNIQUE (event_id, giver_participant_id),
  UNIQUE (event_id, receiver_participant_id)
);

CREATE INDEX IF NOT EXISTS idx_santa_assignments_event_id ON public.santa_assignments(event_id);

-- 6. Event Exclusions
CREATE TABLE IF NOT EXISTS public.event_exclusions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  participant_id UUID NOT NULL REFERENCES public.participants(id) ON DELETE CASCADE,
  excluded_participant_id UUID NOT NULL REFERENCES public.participants(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (participant_id <> excluded_participant_id),
  UNIQUE (event_id, participant_id, excluded_participant_id)
);

CREATE INDEX IF NOT EXISTS idx_event_exclusions_event_id ON public.event_exclusions(event_id);

-- 7. Event Activity
CREATE TABLE IF NOT EXISTS public.event_activity (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  participant_id UUID REFERENCES public.participants(id) ON DELETE SET NULL,
  activity_type TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_event_activity_event_created ON public.event_activity(event_id, created_at DESC);

-- 8. Moderation Logs
CREATE TABLE IF NOT EXISTS public.moderation_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  admin_action TEXT NOT NULL,
  target_id TEXT NOT NULL,
  reason TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_moderation_logs_event_id ON public.moderation_logs(event_id, created_at DESC);

-- 9. Event Settings
CREATE TABLE IF NOT EXISTS public.event_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  setting_key TEXT NOT NULL,
  setting_value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (event_id, setting_key)
);

-- Updated_at triggers
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_events_updated_at ON public.events;
CREATE TRIGGER trg_events_updated_at
  BEFORE UPDATE ON public.events
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_wishlist_items_updated_at ON public.wishlist_items;
CREATE TRIGGER trg_wishlist_items_updated_at
  BEFORE UPDATE ON public.wishlist_items
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_event_settings_updated_at ON public.event_settings;
CREATE TRIGGER trg_event_settings_updated_at
  BEFORE UPDATE ON public.event_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
