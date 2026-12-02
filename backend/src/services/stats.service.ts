import { SessionModel, UserModel, BadgeModel, TeamModel } from '../models';
import { UserRole } from '../types';
import logger from '../utils/logger.util';

export class StatsService {
  private sessionModel: SessionModel;
  private userModel: UserModel;
  private badgeModel: BadgeModel;
  private teamModel: TeamModel;

  constructor() {
    this.sessionModel = new SessionModel();
    this.userModel = new UserModel();
    this.badgeModel = new BadgeModel();
    this.teamModel = new TeamModel();
  }

  getPersonalKPIs(
    userId: number,
    startDate: string,
    endDate: string,
    requesterId: number,
    requesterRole: UserRole
  ): {
    totalWorkMinutes: number;
    totalWorkHours: number;
    totalSessions: number;
    averageSessionMinutes: number;
    totalBadges: number;
    openSessions: number;
  } {
    if (requesterRole === UserRole.EMPLOYEE && requesterId !== userId) {
      throw new Error('Insufficient permissions');
    }

    if (requesterRole === UserRole.MANAGER && requesterId !== userId) {
      const requester = this.userModel.findById(requesterId);
      const targetUser = this.userModel.findById(userId);

      if (!requester || !targetUser || requester.team_id !== targetUser.team_id) {
        throw new Error('Insufficient permissions');
      }
    }

    const totalMinutes = this.sessionModel.getTotalMinutesByUserIdAndDateRange(
      userId,
      startDate,
      endDate
    );
    const sessions = this.sessionModel.findCompletedByUserIdAndDateRange(
      userId,
      startDate,
      endDate
    );
    const allSessions = this.sessionModel.findByUserId(userId);
    const openSessions = allSessions.filter(s => !s.is_complete).length;
    const totalBadges = this.badgeModel.countByUserId(userId);

    return {
      totalWorkMinutes: totalMinutes,
      totalWorkHours: Math.round((totalMinutes / 60) * 100) / 100,
      totalSessions: sessions.length,
      averageSessionMinutes: sessions.length > 0 ? Math.round(totalMinutes / sessions.length) : 0,
      totalBadges,
      openSessions
    };
  }

  getDailyHoursChart(
    userId: number,
    startDate: string,
    endDate: string,
    requesterId: number,
    requesterRole: UserRole
  ): Array<{ date: string; hours: number; minutes: number }> {
    if (requesterRole === UserRole.EMPLOYEE && requesterId !== userId) {
      throw new Error('Insufficient permissions');
    }

    if (requesterRole === UserRole.MANAGER && requesterId !== userId) {
      const requester = this.userModel.findById(requesterId);
      const targetUser = this.userModel.findById(userId);

      if (!requester || !targetUser || requester.team_id !== targetUser.team_id) {
        throw new Error('Insufficient permissions');
      }
    }

    const sessions = this.sessionModel.findCompletedByUserIdAndDateRange(
      userId,
      startDate,
      endDate
    );

    const dailyData: { [key: string]: number } = {};

    sessions.forEach(session => {
      if (session.duration_minutes) {
        const date = session.start_time.split(' ')[0];
        if (!dailyData[date]) {
          dailyData[date] = 0;
        }
        dailyData[date] += session.duration_minutes;
      }
    });

    return Object.keys(dailyData)
      .sort()
      .map(date => ({
        date,
        hours: Math.round((dailyData[date] / 60) * 100) / 100,
        minutes: dailyData[date]
      }));
  }

  getWeeklyHoursChart(
    userId: number,
    startDate: string,
    endDate: string,
    requesterId: number,
    requesterRole: UserRole
  ): Array<{ week: string; hours: number; minutes: number }> {
    if (requesterRole === UserRole.EMPLOYEE && requesterId !== userId) {
      throw new Error('Insufficient permissions');
    }

    if (requesterRole === UserRole.MANAGER && requesterId !== userId) {
      const requester = this.userModel.findById(requesterId);
      const targetUser = this.userModel.findById(userId);

      if (!requester || !targetUser || requester.team_id !== targetUser.team_id) {
        throw new Error('Insufficient permissions');
      }
    }

    const sessions = this.sessionModel.findCompletedByUserIdAndDateRange(
      userId,
      startDate,
      endDate
    );

    const weeklyData: { [key: string]: number } = {};

    sessions.forEach(session => {
      if (session.duration_minutes) {
        const date = new Date(session.start_time);
        const week = this.getWeekNumber(date);
        const year = date.getFullYear();
        const weekKey = `${year}-W${week.toString().padStart(2, '0')}`;

        if (!weeklyData[weekKey]) {
          weeklyData[weekKey] = 0;
        }
        weeklyData[weekKey] += session.duration_minutes;
      }
    });

    return Object.keys(weeklyData)
      .sort()
      .map(week => ({
        week,
        hours: Math.round((weeklyData[week] / 60) * 100) / 100,
        minutes: weeklyData[week]
      }));
  }

  getTeamKPIs(
    teamId: number,
    startDate: string,
    endDate: string,
    requesterId: number,
    requesterRole: UserRole
  ): {
    teamName: string;
    totalMembers: number;
    totalWorkHours: number;
    averageHoursPerMember: number;
    totalSessions: number;
    memberStats: Array<{
      userId: number;
      name: string;
      hours: number;
      sessions: number;
    }>;
  } {
    if (requesterRole === UserRole.MANAGER) {
      const requester = this.userModel.findById(requesterId);
      if (!requester || requester.team_id !== teamId) {
        throw new Error('Insufficient permissions');
      }
    }

    const team = this.teamModel.findById(teamId);
    if (!team) {
      throw new Error('Team not found');
    }

    const members = this.userModel.findByTeamId(teamId);
    const sessions = this.sessionModel.findByTeamIdAndDateRange(teamId, startDate, endDate);

    let totalMinutes = 0;
    let totalSessions = 0;

    const memberStats = members.map(member => {
      const memberSessions = sessions.filter(s => s.user_id === member.id && s.is_complete);
      const memberMinutes = memberSessions.reduce((sum, s) => sum + (s.duration_minutes || 0), 0);
      
      totalMinutes += memberMinutes;
      totalSessions += memberSessions.length;

      return {
        userId: member.id,
        name: `${member.first_name} ${member.last_name}`,
        hours: Math.round((memberMinutes / 60) * 100) / 100,
        sessions: memberSessions.length
      };
    });

    return {
      teamName: team.name,
      totalMembers: members.length,
      totalWorkHours: Math.round((totalMinutes / 60) * 100) / 100,
      averageHoursPerMember:
        members.length > 0
          ? Math.round((totalMinutes / 60 / members.length) * 100) / 100
          : 0,
      totalSessions,
      memberStats: memberStats.sort((a, b) => b.hours - a.hours)
    };
  }

  getGlobalKPIs(startDate: string, endDate: string): {
    totalUsers: number;
    totalTeams: number;
    totalWorkHours: number;
    totalSessions: number;
    averageHoursPerUser: number;
    usersByRole: {
      employees: number;
      managers: number;
      admins: number;
    };
    topUsers: Array<{
      userId: number;
      name: string;
      hours: number;
    }>;
  } {
    const allUsers = this.userModel.findAll();
    const allTeams = this.teamModel.findAll();

    let totalMinutes = 0;
    let totalSessions = 0;

    const userStats = allUsers.map(user => {
      const userMinutes = this.sessionModel.getTotalMinutesByUserIdAndDateRange(
        user.id,
        startDate,
        endDate
      );
      const userSessionCount = this.sessionModel
        .findCompletedByUserIdAndDateRange(user.id, startDate, endDate)
        .length;

      totalMinutes += userMinutes;
      totalSessions += userSessionCount;

      return {
        userId: user.id,
        name: `${user.first_name} ${user.last_name}`,
        hours: Math.round((userMinutes / 60) * 100) / 100
      };
    });

    const topUsers = userStats
      .sort((a, b) => b.hours - a.hours)
      .slice(0, 10);

    return {
      totalUsers: allUsers.length,
      totalTeams: allTeams.length,
      totalWorkHours: Math.round((totalMinutes / 60) * 100) / 100,
      totalSessions,
      averageHoursPerUser:
        allUsers.length > 0
          ? Math.round((totalMinutes / 60 / allUsers.length) * 100) / 100
          : 0,
      usersByRole: {
        employees: this.userModel.countByRole(UserRole.EMPLOYEE),
        managers: this.userModel.countByRole(UserRole.MANAGER),
        admins: this.userModel.countByRole(UserRole.ADMIN)
      },
      topUsers
    };
  }

  private getWeekNumber(date: Date): number {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  }
}

export default StatsService;