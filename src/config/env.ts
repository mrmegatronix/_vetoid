/**
 * Reads venue PINs from Expo public environment variables (.env).
 */
const rawPin = process.env.EXPO_PUBLIC_STAFF_PIN?.replace(/\D/g, '') ?? '';
const rawOverride = process.env.EXPO_PUBLIC_OVERRIDE_PIN?.replace(/\D/g, '') ?? '';

export const ENV_STAFF_PIN: string = rawPin.length >= 4 ? rawPin : '3528';
export const ENV_OVERRIDE_PIN: string = rawOverride.length >= 4 ? rawOverride : '9999';
