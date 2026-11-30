import type { AuthRepository } from '../../domain/repositories/AuthRepository';
import type { UserRole } from '../../domain/entities/User';

export class RegisterUseCase {
  constructor(private readonly auth: AuthRepository) {}
  execute(name: string, email: string, password: string, role: UserRole) {
    return this.auth.register(name, email, password, role);
  }
}
