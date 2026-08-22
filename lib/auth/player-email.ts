/**
 * Players authenticate with a Player ID + password, not an email — but
 * Supabase Auth needs an email-shaped identifier under the hood. We map
 * each player_code to a deterministic, non-routable synthetic address.
 * This file has no server-only data in it, so it's safe to import from
 * both client and server code (e.g. the login form needs it too).
 */
export function playerCodeToSyntheticEmail(playerCode: string): string {
  return `${playerCode.trim().toLowerCase()}@players.havoc.internal`;
}
