export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
  message?: string;
}

export interface Stats {
  totalWorkMinutes: number;
  totalWorkHours: number;
  totalSessions: number;
  averageSessionMinutes: number;
  totalBadges: number;
  openSessions: number;
}

export interface ChartData {
  date?: string;
  week?: string;
  hours: number;
  minutes: number;
}
