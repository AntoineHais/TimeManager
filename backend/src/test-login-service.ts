import { AuthService } from './services/auth.service';
import { initDatabase } from './config/database';

async function testLogin() {
  console.log('🧪 Testing login service...\n');

  initDatabase();

  const authService = new AuthService();

  const email = 'admin@timemanager.com';
  const password = 'admin123';

  console.log('📧 Email:', email);
  console.log('🔑 Password:', password);
  console.log('\n🔐 Attempting login...\n');

  const result = await authService.login(email, password);

  if (result) {
    console.log('✅ Login successful!');
    console.log('\nUser:', {
      id: result.user.id,
      email: result.user.email,
      role: result.user.role
    });
    console.log('\n🎫 Access Token:', result.accessToken.substring(0, 50) + '...');
    console.log('🔄 Refresh Token:', result.refreshToken.substring(0, 50) + '...');
  } else {
    console.log('❌ Login failed - service returned null');
  }
}

testLogin().catch(error => {
  console.error('❌ Error:', error);
});
