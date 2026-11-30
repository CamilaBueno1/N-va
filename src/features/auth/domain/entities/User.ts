export type UserRole = 'client' | 'seller';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  createdAt: string;
}
