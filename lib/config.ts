import Constants from 'expo-constants';
/**
 * WarmCheck runtime config. The Python serverless backend (api/coach.py
 * on Vercel) calls Gemini server side with the GEMINI_API_KEY
 * environment variable. On the deployed web app the coach endpoint is
 * same origin (/api/coach). Builds can set EXPO_PUBLIC_API_URL to a
 * deployed backend origin instead. Without a reachable backend the app
 * uses its on-device demo coach and labels the result DEMO. The Gemini
 * key lives server-side only, never in app code.
 */
export const API_BASE = (process.env.EXPO_PUBLIC_API_URL ?? '').trim().replace(/\/$/, '');
export const backendUrl: string = API_BASE;
export const firebaseConfigured = false;
export const appName: string = Constants.expoConfig?.name ?? 'WarmCheck';
export const appVersion: string = Constants.expoConfig?.version ?? '1.0.0';
