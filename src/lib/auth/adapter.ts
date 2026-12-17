import type {
  AuthAdapter,
  AuthEndpoints,
  AuthResult,
  FetchAuthAdapterOptions,
  RequestPasswordResetInput,
  ResetPasswordInput,
  SignInInput,
  SignUpInput
} from './types';

const DEFAULT_ENDPOINTS: AuthEndpoints = {
  signIn: '/api/auth/sign-in',
  signUp: '/api/auth/sign-up',
  requestPasswordReset: '/api/auth/password/forgot',
  resetPassword: '/api/auth/password/reset'
};

type ApiPayload = {
  success?: boolean;
  message?: string;
};

function isApiPayload(value: unknown): value is ApiPayload {
  return typeof value === 'object' && value !== null;
}

/**
 * Creates an adapter for an existing authentication API.
 * Authentication and security decisions always remain on the backend.
 */
export function createFetchAuthAdapter(
  options: FetchAuthAdapterOptions = {}
): AuthAdapter {
  const baseUrl = (options.baseUrl ?? '').replace(/\/+$/, '');
  const endpoints: AuthEndpoints = {
    ...DEFAULT_ENDPOINTS,
    ...options.endpoints
  };

  async function post(path: string, payload: object): Promise<AuthResult> {
    try {
      const csrfToken = options.getCsrfToken?.();
      const headers: Record<string, string> = {
        Accept: 'application/json',
        'Content-Type': 'application/json'
      };

      if (csrfToken) headers['X-CSRF-Token'] = csrfToken;

      const response = await fetch(baseUrl + path, {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify(payload)
      });

      const body: unknown = await response.json().catch(() => null);
      const apiBody = isApiPayload(body) ? body : null;

      return {
        success: response.ok && apiBody?.success !== false,
        message: apiBody?.message
      };
    } catch {
      return {
        success: false,
        message: 'Unable to reach the authentication service. Please try again.'
      };
    }
  }

  return {
    signIn: (input: SignInInput) => post(endpoints.signIn, input),
    signUp: (input: SignUpInput) => post(endpoints.signUp, input),
    requestPasswordReset: (input: RequestPasswordResetInput) =>
      post(endpoints.requestPasswordReset, input),
    resetPassword: (input: ResetPasswordInput) =>
      post(endpoints.resetPassword, input)
  };
}

/**
 * Safe fallback while no real authentication service is connected.
 * It never accepts credentials or reports a successful account operation.
 */
const unavailableResult = {
  success: false,
  message: 'Authentication service is not configured yet.'
};

export const demoAuthAdapter: AuthAdapter = {
  async signIn() {
    return unavailableResult;
  },
  async signUp() {
    return unavailableResult;
  },
  async requestPasswordReset() {
    return unavailableResult;
  },
  async resetPassword() {
    return unavailableResult;
  }
};
