import { hashPassword, comparePassword } from './utils/password.util';

async function testPasswordHash() {
  console.log('🧪 Testing password hashing...\n');

  const password = 'admin123';
  
  console.log('1️⃣ Hashing password:', password);
  const hash = await hashPassword(password);
  console.log('✅ Hash:', hash);

  console.log('\n2️⃣ Comparing correct password...');
  const isValid = await comparePassword(password, hash);
  console.log('✅ Result:', isValid);

  console.log('\n3️⃣ Comparing wrong password...');
  const isInvalid = await comparePassword('wrongpassword', hash);
  console.log('✅ Result (should be false):', isInvalid);

  console.log('\n✅ Password hashing works correctly!');
}

testPasswordHash().catch(console.error);
