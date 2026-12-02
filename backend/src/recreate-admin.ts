import { UserModel } from './models';
import { UserRole } from './types';
import { hashPassword } from './utils/password.util';
import { initDatabase, runMigrations } from './config/database';

async function recreateAdmin() {
  console.log('🔧 Recreating admin user...\n');

  initDatabase();
  runMigrations();

  const userModel = new UserModel();

  // Supprimer l'ancien admin s'il existe
  const existingAdmin = userModel.findByEmail('admin@timemanager.com');
  
  if (existingAdmin) {
    console.log('🗑️  Deleting existing admin...');
    userModel.delete(existingAdmin.id);
    console.log('✅ Existing admin deleted');
  }

  // Créer le nouveau admin
  console.log('\n👤 Creating new admin user...');
  const password = 'admin123';
  const passwordHash = await hashPassword(password);
  
  console.log('Password:', password);
  console.log('Hash generated:', passwordHash.substring(0, 30) + '...');

  const admin = userModel.createWithHash({
    email: 'admin@timemanager.com',
    password_hash: passwordHash,
    first_name: 'Admin',
    last_name: 'System',
    role: UserRole.ADMIN,
    team_id: null
  });

  console.log('\n✅ Admin user created successfully!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📧 Email:    admin@timemanager.com');
  console.log('🔑 Password: admin123');
  console.log('👑 Role:     ADMIN');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  
  // Vérifier le mot de passe
  const { comparePassword } = await import('./utils/password.util');
  const isValid = await comparePassword(password, admin.password_hash);
  console.log('\n🔐 Password verification:', isValid ? '✅ VALID' : '❌ INVALID');
}

recreateAdmin().catch(console.error);
