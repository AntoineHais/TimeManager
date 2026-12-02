import { UserModel } from './models';
import { initDatabase } from './config/database';

initDatabase();

const userModel = new UserModel();

console.log('📊 Checking users in database...\n');

// Tous les utilisateurs
const allUsers = userModel.findAll();
console.log('Total users:', allUsers.length);

allUsers.forEach(user => {
  console.log('\nUser:', {
    id: user.id,
    email: user.email,
    first_name: user.first_name,
    last_name: user.last_name,
    role: user.role,
    is_active: user.is_active,
    password_hash: user.password_hash.substring(0, 20) + '...'
  });
});

// Chercher spécifiquement l'admin
console.log('\n🔍 Looking for admin@timemanager.com...');
const admin = userModel.findByEmail('admin@timemanager.com');

if (admin) {
  console.log('✅ Admin found:', {
    id: admin.id,
    email: admin.email,
    role: admin.role,
    is_active: admin.is_active
  });
} else {
  console.log('❌ Admin NOT found');
}
