import { UserModel } from './models';
import { UserRole } from './types';
import { hashPassword } from './utils/password.util';
import { initDatabase, runMigrations } from './config/database';

async function createAdminUser() {
  console.log('🔧 Creating admin user...\n');

  initDatabase();
  runMigrations();

  const userModel = new UserModel();

  // Vérifier si l'admin existe déjà
  const existingAdmin = userModel.findByEmail('admin@timemanager.com');
  
  if (existingAdmin) {
    console.log('✅ Admin user already exists');
    console.log('Email:', existingAdmin.email);
    console.log('Role:', existingAdmin.role);
    return;
  }

  // Créer l'admin
  const passwordHash = await hashPassword('admin123');
  
  const admin = userModel.createWithHash({
    email: 'admin@timemanager.com',
    password_hash: passwordHash,
    first_name: 'Admin',
    last_name: 'System',
    role: UserRole.ADMIN,
    team_id: null
  });

  console.log('✅ Admin user created successfully!');
  console.log('Email:', admin.email);
  console.log('Password: admin123');
  console.log('Role:', admin.role);
}

createAdminUser().catch(console.error);
