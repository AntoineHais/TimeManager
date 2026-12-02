export enum UserRole {
  EMPLOYEE = 'EMPLOYEE',
  MANAGER = 'MANAGER',
  ADMIN = 'ADMIN'
}

export enum TeamType {
  DAY = 'DAY',
  NIGHT = 'NIGHT'
}

export interface User {
  id: number;
  email: string;
  password_hash: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  team_id: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Team {
  id: number;
  name: string;
  type: TeamType;
  manager_id: number | null;
  created_at: string;
  updated_at: string;
}

// DTO pour ne pas exposer le password_hash
export interface UserDTO {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  team_id: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateUserInput {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  team_id?: number | null;
}

export interface UpdateUserInput {
  email?: string;
  first_name?: string;
  last_name?: string;
  role?: UserRole;
  team_id?: number | null;
  is_active?: boolean;
}