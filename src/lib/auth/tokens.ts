import crypto from "node:crypto";
import { cookies } from "next/headers";

export function generateSecureToken(): string {
  return crypto.randomBytes(32).toString("base64url");
}

export function hashToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export function verifyTokenHash(rawToken: string, storedHash: string): boolean {
  if (!rawToken || !storedHash) return false;
  const computed = Buffer.from(hashToken(rawToken), "hex");
  const expected = Buffer.from(storedHash, "hex");
  if (computed.length !== expected.length) return false;
  return crypto.timingSafeEqual(computed, expected);
}

export function getParticipantCookieName(eventId: string): string {
  return `ssc_p_${eventId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
}

export function getAdminCookieName(eventId: string): string {
  return `ssc_a_${eventId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
}

function shouldUseSecureCookie(): boolean {
  if (process.env.NODE_ENV !== "production") return false;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "";
  if (appUrl.startsWith("http://")) return false;
  if (appUrl.startsWith("https://")) return true;
  return false;
}

export async function setParticipantSessionCookie(eventId: string, rawToken: string) {
  const store = await cookies();
  store.set(getParticipantCookieName(eventId), rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: shouldUseSecureCookie(),
    path: "/",
    maxAge: 60 * 60 * 24 * 90,
  });
}

export async function setAdminSessionCookie(eventId: string, rawToken: string) {
  const store = await cookies();
  store.set(getAdminCookieName(eventId), rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: shouldUseSecureCookie(),
    path: "/",
    maxAge: 60 * 60 * 24 * 90,
  });
}

export async function clearParticipantSessionCookie(eventId: string) {
  const store = await cookies();
  store.delete(getParticipantCookieName(eventId));
}

export async function getParticipantTokenFromCookies(eventId: string): Promise<string | null> {
  const store = await cookies();
  return store.get(getParticipantCookieName(eventId))?.value ?? null;
}

export async function getAdminTokenFromCookies(eventId: string): Promise<string | null> {
  const store = await cookies();
  return store.get(getAdminCookieName(eventId))?.value ?? null;
}
