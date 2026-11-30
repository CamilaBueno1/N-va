import type { AuthRepository } from '../../domain/repositories/AuthRepository';

export class LogoutUseCase {
  constructor(private readonly auth: AuthRepository) {}
  execute() { return this.auth.logout(); }
}
