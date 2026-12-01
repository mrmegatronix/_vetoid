/**
 * Reads venue PINs from local/CI environment variables (.env — gitignored).
 * Neutral '0000' fallback is used only when unconfigured in local development.
 */
const rawPin = process.env.EXPO_PUBLIC_STAFF_PIN?.replace(/\D/g, '') ?? '';
const rawOverride = process.env.EXPO_PUBLIC_OVERRIDE_PIN?.replace(/\D/g, '') ?? '';

export const ENV_STAFF_PIN: string = rawPin.length >= 4 ? rawPin : '0000';
export const ENV_OVERRIDE_PIN: string = rawOverride.length >= 4 ? rawOverride : '0000';
