-- The Secret Santa Club — Row Level Security & Storage Configuration
-- All client writes go through Next.js Route Handlers using the server-side service role
-- after validating cryptographic HttpOnly session tokens and event permissions.
-- Direct anon access is strictly locked down so sensitive columns (token hashes, assignments, moderation logs)
-- can NEVER be queried directly from the browser via Supabase anon key.

ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.santa_draws ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.santa_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_exclusions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_activity ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_settings ENABLE ROW LEVEL SECURITY;

-- Public-safe view for reading event metadata without exposing admin_token_hash
CREATE OR REPLACE VIEW public.public_events AS
SELECT
  id, name, slug, description, admin_name,
  event_date, exchange_date, timezone, currency,
  minimum_budget, maximum_budget, wishlist_deadline,
  welcome_message, cover_image, visibility, status,
  draw_status, draw_completed_at, reveal_at, created_at
FROM public.events;

-- Public-safe view for participants without exposing participant_token_hash
CREATE OR REPLACE VIEW public.public_participants AS
SELECT
  id, event_id, display_name, avatar,
  wishlist_completed, joined_at, last_active_at, status
FROM public.participants
WHERE status = 'active';

-- Deny all direct anon/authenticated table access; server-side service role enforces fine-grained auth.
-- (Explicit deny-by-default with RLS enabled and no permissive anon policies.)
REVOKE ALL ON public.events FROM anon, authenticated;
REVOKE ALL ON public.participants FROM anon, authenticated;
REVOKE ALL ON public.wishlist_items FROM anon, authenticated;
REVOKE ALL ON public.santa_draws FROM anon, authenticated;
REVOKE ALL ON public.santa_assignments FROM anon, authenticated;
REVOKE ALL ON public.event_exclusions FROM anon, authenticated;
REVOKE ALL ON public.event_activity FROM anon, authenticated;
REVOKE ALL ON public.moderation_logs FROM anon, authenticated;
REVOKE ALL ON public.event_settings FROM anon, authenticated;

-- Storage bucket for uploaded gift images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'gift-images',
  'gift-images',
  TRUE,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Allow public read of uploaded gift images; uploads go through authenticated server API
DROP POLICY IF EXISTS "Public read gift images" ON storage.objects;
CREATE POLICY "Public read gift images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'gift-images');
