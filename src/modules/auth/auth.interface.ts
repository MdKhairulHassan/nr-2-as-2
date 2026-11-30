export type UserRole = 'attendee' | 'organizer';
export interface IUser {
  name: string;
  email: string;
  password: string;
  is_active?: boolean | null;
  role?: UserRole;
}
