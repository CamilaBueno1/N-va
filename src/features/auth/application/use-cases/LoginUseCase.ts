import type { AuthRepository } from '../../domain/repositories/AuthRepository';

export class LoginUseCase {
  constructor(private readonly auth: AuthRepository) {}
  execute(email: string, password: string) { return this.auth.login(email, password); }
}
