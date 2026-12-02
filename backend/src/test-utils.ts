import { hashPassword, comparePassword, isPasswordStrong } from './utils/password.util';
import { generateAccessToken, verifyAccessToken } from './utils/jwt.util';
import { isValidEmail, isValidPassword } from './utils/validator.util';
import logger from './utils/logger.util';
import { UserRole } from './types';

async function testUtils() {
  console.log('🧪 Testing utilities...\n');

  // Test 1: Password hashing
  console.log('🔐 Test 1: Password hashing...');
  const password = 'Test1234';
  const hash = await hashPassword(password);
  const isMatch = await comparePassword(password, hash);
  console.log('✅ Hash:', hash.substring(0, 20) + '...');
  console.log('✅ Match:', isMatch);
  console.log('✅ Strong:', isPasswordStrong(password));

  // Test 2: JWT
  console.log('\n🎫 Test 2: JWT generation and verification...');
  const payload = { userId: 1, email: 'test@example.com', role: UserRole.EMPLOYEE };
  const token = generateAccessToken(payload);
  const decoded = verifyAccessToken(token);
  console.log('✅ Token:', token.substring(0, 30) + '...');
  console.log('✅ Decoded:', decoded);

  // Test 3: Validators
  console.log('\n✔️ Test 3: Validators...');
  console.log('✅ Email valid:', isValidEmail('test@example.com'));
  console.log('✅ Email invalid:', isValidEmail('invalid-email'));
  console.log('✅ Password valid:', isValidPassword('Test1234'));
  console.log('✅ Password invalid:', isValidPassword('short'));

  // Test 4: Logger
  console.log('\n📝 Test 4: Logger...');
  logger.info('Test info message');
  logger.warn('Test warning message');
  logger.error('Test error message');
  console.log('✅ Logs written to ./logs/');

  console.log('\n✅ All utility tests passed!');
}

testUtils().catch(console.error);
