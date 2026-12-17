export interface AuthResult {
  success: boolean;
  message?: string;
}

export interface SignInInput {
  identifier: string;
  password: string;
  rememberMe: boolean;
}

export interface SignUpInput {
  username: string;
  email: string;
  password: string;
  acceptedTerms: boolean;
}

export interface RequestPasswordResetInput {
  email: string;
}

export interface ResetPasswordInput {
  token: string;
  password: string;
}

export interface AuthAdapter {
  signIn(input: SignInInput): Promise<AuthResult>;
  signUp(input: SignUpInput): Promise<AuthResult>;
  requestPasswordReset(input: RequestPasswordResetInput): Promise<AuthResult>;
  resetPassword(input: ResetPasswordInput): Promise<AuthResult>;
}

export interface AuthEndpoints {
  signIn: string;
  signUp: string;
  requestPasswordReset: string;
  resetPassword: string;
}

export interface FetchAuthAdapterOptions {
  baseUrl?: string;
  endpoints?: Partial<AuthEndpoints>;
  getCsrfToken?: () => string | undefined;
}
