import { demoAuthAdapter } from './adapter';
import type { AuthAdapter } from './types';

/**
 * Template mode is intentionally enabled by default.
 * Replace the adapter and set isDemoMode to false when your backend is ready.
 */
export const isDemoMode = true;
export const authAdapter: AuthAdapter = demoAuthAdapter;
