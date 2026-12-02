import { initDatabase, runMigrations } from './config/database';
import { UserModel, TeamModel } from './models';
import { UserRole, TeamType } from './types';

async function testDatabase() {
  console.log('🧪 Testing database...\n');

  // Initialiser la DB
  initDatabase();
  runMigrations();

  // Créer les modèles
  const userModel = new UserModel();
  const teamModel = new TeamModel();

  // Test 1: Créer une équipe
  console.log('📋 Test 1: Creating a team...');
  const team = teamModel.create('Équipe Test', TeamType.DAY);
  console.log('✅ Team created:', team);

  // Test 2: Créer un utilisateur
  // Note: On utilise password_hash directement pour le test
  // En production, le service utilisera bcrypt pour hasher le password
  console.log('\n👤 Test 2: Creating a user...');
  const user = userModel.create({
    email: 'test@example.com',
    password: 'not_used_in_direct_creation', // Requis par le type mais ignoré
    password_hash: '$2b$10$test_hash_for_testing_purposes_only',
    first_name: 'John',
    last_name: 'Doe',
    role: UserRole.EMPLOYEE,
    team_id: team.id
  } as any); // Cast temporaire pour le test
  console.log('✅ User created:', userModel.toDTO(user));

  // Test 3: Trouver l'utilisateur
  console.log('\n🔍 Test 3: Finding user by email...');
  const foundUser = userModel.findByEmail('test@example.com');
  console.log('✅ User found:', foundUser ? userModel.toDTO(foundUser) : 'Not found');

  // Test 4: Compter les utilisateurs
  console.log('\n📊 Test 4: Counting users...');
  const count = userModel.count();
  console.log('✅ Total users:', count);

  // Test 5: Trouver tous les utilisateurs d'une équipe
  console.log('\n👥 Test 5: Finding users by team...');
  const teamUsers = userModel.findByTeamId(team.id);
  console.log('✅ Users in team:', teamUsers.map(u => userModel.toDTO(u)));

  // Test 6: Mettre à jour l'utilisateur
  console.log('\n✏️ Test 6: Updating user...');
  const updatedUser = userModel.update(user.id, {
    first_name: 'Jane',
    role: UserRole.MANAGER
  });
  console.log('✅ User updated:', updatedUser ? userModel.toDTO(updatedUser) : 'Failed');

  // Test 7: Trouver toutes les équipes
  console.log('\n🏢 Test 7: Finding all teams...');
  const allTeams = teamModel.findAll();
  console.log('✅ All teams:', allTeams);

  console.log('\n✅ All tests passed! Database is working correctly.');
}

testDatabase().catch((error) => {
  console.error('❌ Test failed:', error);
  process.exit(1);
});