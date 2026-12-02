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

export interface BadgeResponse {
  success: boolean;
  data: {
    badge: Badge;
    session: WorkSession;
  };
  message: string;
}
