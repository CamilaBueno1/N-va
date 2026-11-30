export type RecoveryCredentials =
  | { tokenHash: string }
  | { accessToken: string; refreshToken: string };

export interface PasswordRecoveryRepository {
  request(email: string, redirectTo: string): Promise<void>;
  open(credentials: RecoveryCredentials): Promise<void>;
  update(password: string): Promise<void>;
}
