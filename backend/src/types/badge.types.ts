export enum BadgeType {
  IN = 'IN',
  OUT = 'OUT'
}

export interface Badge {
  id: number;
  user_id: number;
  type: BadgeType;
  timestamp: string;
}

export interface WorkSession {
  id: number;
  user_id: number;
  badge_in_id: number;
  badge_out_id: number | null;
  start_time: string;
  end_time: string | null;
  duration_minutes: number | null;
  is_complete: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateBadgeInput {
  user_id: number;
  type: BadgeType;
}

export interface WorkSessionWithDetails extends WorkSession {
  user_first_name?: string;
  user_last_name?: string;
  user_email?: string;
}