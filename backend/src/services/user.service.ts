import { UserModel, TeamModel } from '../models';
import { User, UserDTO, CreateUserInput, UpdateUserInput, UserRole } from '../types';
import { hashPassword } from '../utils/password.util';
import logger from '../utils/logger.util';

export class UserService {
  private userModel: UserModel;
  private teamModel: TeamModel;

  constructor() {
    this.userModel = new UserModel();
    this.teamModel = new TeamModel();
  }

  /**
   * Récupère tous les utilisateurs (ADMIN uniquement)
   */
  getAllUsers(): UserDTO[] {
    const users = this.userModel.findAll();
    return users.map(user => this.userModel.toDTO(user));
  }

  /**
   * Récupère un utilisateur par ID
   */
  getUserById(id: number, requesterId: number, requesterRole: UserRole): UserDTO | null {
    const user = this.userModel.findById(id);
    
    if (!user) {
      return null;
    }

    // EMPLOYEE peut voir uniquement son propre profil
    if (requesterRole === UserRole.EMPLOYEE && requesterId !== id) {
      throw new Error('Insufficient permissions');
    }

    // MANAGER peut voir les utilisateurs de son équipe
    if (requesterRole === UserRole.MANAGER) {
      const requester = this.userModel.findById(requesterId);
      if (requester && requester.team_id !== user.team_id && requesterId !== id) {
        throw new Error('Insufficient permissions');
      }
    }

    return this.userModel.toDTO(user);
  }

  /**
   * Récupère les utilisateurs d'une équipe
   */
  getUsersByTeam(teamId: number, requesterId: number, requesterRole: UserRole): UserDTO[] {
    // Vérifier que l'équipe existe
    const team = this.teamModel.findById(teamId);
    if (!team) {
      throw new Error('Team not found');
    }

    // MANAGER peut voir uniquement son équipe
    if (requesterRole === UserRole.MANAGER) {
      const requester = this.userModel.findById(requesterId);
      if (!requester || requester.team_id !== teamId) {
        throw new Error('Insufficient permissions');
      }
    }

    const users = this.userModel.findByTeamId(teamId);
    return users.map(user => this.userModel.toDTO(user));
  }

  /**
   * Crée un nouvel utilisateur (ADMIN uniquement)
   */
  async createUser(input: CreateUserInput): Promise<UserDTO> {
    try {
      // Vérifier si l'email existe déjà
      const existingUser = this.userModel.findByEmail(input.email);
      if (existingUser) {
        throw new Error('Email already exists');
      }

      // Vérifier que l'équipe existe si fournie
      if (input.team_id) {
        const team = this.teamModel.findById(input.team_id);
        if (!team) {
          throw new Error('Team not found');
        }
      }

      // Hasher le mot de passe
      const password_hash = await hashPassword(input.password);

      // Créer l'utilisateur
      const user = this.userModel.create({
        ...input,
        password_hash
      });

      logger.info(`User created: ${user.email} (role: ${user.role})`);

      return this.userModel.toDTO(user);
    } catch (error) {
      logger.error('Create user error:', error);
      throw error;
    }
  }

  /**
   * Met à jour un utilisateur (ADMIN uniquement)
   */
  updateUser(id: number, input: UpdateUserInput): UserDTO | null {
    try {
      // Vérifier que l'utilisateur existe
      const existingUser = this.userModel.findById(id);
      if (!existingUser) {
        throw new Error('User not found');
      }

      // Vérifier l'email si changé
      if (input.email && input.email !== existingUser.email) {
        const emailExists = this.userModel.findByEmail(input.email);
        if (emailExists) {
          throw new Error('Email already exists');
        }
      }

      // Vérifier que l'équipe existe si fournie
      if (input.team_id) {
        const team = this.teamModel.findById(input.team_id);
        if (!team) {
          throw new Error('Team not found');
        }
      }

      // Mettre à jour
      const updatedUser = this.userModel.update(id, input);

      if (updatedUser) {
        logger.info(`User updated: ${updatedUser.email} (ID: ${id})`);
        return this.userModel.toDTO(updatedUser);
      }

      return null;
    } catch (error) {
      logger.error('Update user error:', error);
      throw error;
    }
  }

  /**
   * Supprime un utilisateur (ADMIN uniquement)
   */
  deleteUser(id: number): boolean {
    try {
      // Vérifier que l'utilisateur existe
      const user = this.userModel.findById(id);
      if (!user) {
        throw new Error('User not found');
      }

      // Ne pas permettre de supprimer le dernier admin
      if (user.role === UserRole.ADMIN) {
        const adminCount = this.userModel.countByRole(UserRole.ADMIN);
        if (adminCount <= 1) {
          throw new Error('Cannot delete the last admin user');
        }
      }

      const deleted = this.userModel.delete(id);

      if (deleted) {
        logger.info(`User deleted: ${user.email} (ID: ${id})`);
      }

      return deleted;
    } catch (error) {
      logger.error('Delete user error:', error);
      throw error;
    }
  }

  /**
   * Désactive/Active un utilisateur (ADMIN uniquement)
   */
  toggleUserStatus(id: number): UserDTO | null {
    const user = this.userModel.findById(id);
    if (!user) {
      throw new Error('User not found');
    }

    const updatedUser = this.userModel.update(id, {
      is_active: !user.is_active
    });

    if (updatedUser) {
      logger.info(
        `User status toggled: ${updatedUser.email} ` +
        `(active: ${updatedUser.is_active})`
      );
      return this.userModel.toDTO(updatedUser);
    }

    return null;
  }

  /**
   * Récupère les statistiques des utilisateurs
   */
  getUserStats(): {
    total: number;
    byRole: {
      employees: number;
      managers: number;
      admins: number;
    };
  } {
    return {
      total: this.userModel.count(),
      byRole: {
        employees: this.userModel.countByRole(UserRole.EMPLOYEE),
        managers: this.userModel.countByRole(UserRole.MANAGER),
        admins: this.userModel.countByRole(UserRole.ADMIN)
      }
    };
  }
}

export default UserService;
