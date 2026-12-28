-- Development Preview Seed Data for The Secret Santa Club
-- Do NOT use in production. Run manually in development Supabase instances if you want preview data.
-- Note: Demo tokens here are hashed placeholders; create real events via /create-event for live admin/participant sessions.

INSERT INTO public.events (
  id, name, slug, description, admin_name, admin_token_hash,
  event_date, exchange_date, timezone, currency,
  minimum_budget, maximum_budget, wishlist_deadline, welcome_message,
  visibility, status, draw_status
) VALUES (
  '11111111-1111-4111-8111-111111111111',
  'North Pole Studio Holiday Exchange 2026',
  'north-pole-studio-2026',
  'Our annual cozy studio Secret Santa gathering with cocoa, music, and thoughtful gifts.',
  'Clara',
  '0000000000000000000000000000000000000000000000000000000000000000',
  '2026-12-23T18:00:00Z',
  '2026-12-24T19:00:00Z',
  'UTC',
  'USD',
  20,
  60,
  '2026-12-20T23:59:59Z',
  'Ho Ho Ho! Welcome to North Pole Studio Holiday Exchange 2026. Add your wishes to the sky!',
  'public',
  'open',
  'pending'
) ON CONFLICT (slug) DO NOTHING;
