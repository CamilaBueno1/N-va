import type { User, UserRole } from '../entities/User';

export interface AuthRepository {
  register(name: string, email: string, password: string, role: UserRole): Promise<User>;
  login(email: string, password: string): Promise<User>;
  logout(): Promise<void>;
  getCurrentUser(): Promise<User | null>;
  onAuthChange?(listener: (user: User | null) => void): () => void;
}
