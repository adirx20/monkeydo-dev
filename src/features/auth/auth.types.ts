export interface AuthUser {
  id: string;
  email: string | null;
}

export interface AuthFormResult {
  error?: string;
  needsEmailConfirmation?: boolean;
}
