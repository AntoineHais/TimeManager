import { initDatabase, runMigrations } from './config/database';
import { UserModel, TeamModel, BadgeModel, SessionModel } from './models';
import { UserRole, TeamType, BadgeType } from './types';
import { hashPassword } from './utils/password.util';

async function seedData() {
  console.log('Seeding database with test data...\n');

  initDatabase();
  runMigrations();

  const userModel = new UserModel();
  const teamModel = new TeamModel();
  const badgeModel = new BadgeModel();
  const sessionModel = new SessionModel();

  console.log('Creating teams...');
  
  let teamDay = teamModel.findByName('Équipe Jour');
  let teamNight = teamModel.findByName('Équipe Nuit');

  if (!teamDay) {
    teamDay = teamModel.create('Équipe Jour', TeamType.DAY);
    console.log('Team created: Équipe Jour');
  } else {
    console.log('Team already exists: Équipe Jour');
  }

  if (!teamNight) {
    teamNight = teamModel.create('Équipe Nuit', TeamType.NIGHT);
    console.log('Team created: Équipe Nuit');
  } else {
    console.log('Team already exists: Équipe Nuit');
  }

  console.log('\nCreating admin...');
  
  let admin = userModel.findByEmail('admin@timemanager.com');
  
  if (!admin) {
    const adminHash = await hashPassword('admin123');
    admin = userModel.createWithHash({
      email: 'admin@timemanager.com',
      password_hash: adminHash,
      first_name: 'Admin',
      last_name: 'System',
      role: UserRole.ADMIN,
      team_id: null
    });
    console.log('Admin created: admin@timemanager.com / admin123');
  } else {
    console.log('Admin already exists: admin@timemanager.com');
  }

  console.log('\nCreating managers...');
  
  const managersData = [
    { email: 'manager.day@timemanager.com', firstName: 'Marie', lastName: 'Dupont', teamId: teamDay.id },
    { email: 'manager.night@timemanager.com', firstName: 'Thomas', lastName: 'Martin', teamId: teamNight.id }
  ];

  const managers = [];
  const password = 'manager123';
  const managerHash = await hashPassword(password);

  for (const data of managersData) {
    let manager = userModel.findByEmail(data.email);
    if (!manager) {
      manager = userModel.createWithHash({
        email: data.email,
        password_hash: managerHash,
        first_name: data.firstName,
        last_name: data.lastName,
        role: UserRole.MANAGER,
        team_id: data.teamId
      });
      console.log(`Manager created: ${data.email} / manager123`);
    } else {
      console.log(`Manager already exists: ${data.email}`);
    }
    managers.push(manager);
  }

  teamModel.update(teamDay.id, { manager_id: managers[0].id });
  teamModel.update(teamNight.id, { manager_id: managers[1].id });

  console.log('\nCreating employees...');
  
  const employeesData = [
    { email: 'alice.bernard@timemanager.com', firstName: 'Alice', lastName: 'Bernard', teamId: teamDay.id },
    { email: 'bob.leroy@timemanager.com', firstName: 'Bob', lastName: 'Leroy', teamId: teamDay.id },
    { email: 'claire.petit@timemanager.com', firstName: 'Claire', lastName: 'Petit', teamId: teamDay.id },
    { email: 'david.roux@timemanager.com', firstName: 'David', lastName: 'Roux', teamId: teamDay.id },
    { email: 'emma.simon@timemanager.com', firstName: 'Emma', lastName: 'Simon', teamId: teamDay.id },
    { email: 'frank.moreau@timemanager.com', firstName: 'Frank', lastName: 'Moreau', teamId: teamNight.id },
    { email: 'gina.laurent@timemanager.com', firstName: 'Gina', lastName: 'Laurent', teamId: teamNight.id },
    { email: 'hugo.fournier@timemanager.com', firstName: 'Hugo', lastName: 'Fournier', teamId: teamNight.id },
    { email: 'iris.girard@timemanager.com', firstName: 'Iris', lastName: 'Girard', teamId: teamNight.id },
    { email: 'jules.bonnet@timemanager.com', firstName: 'Jules', lastName: 'Bonnet', teamId: teamNight.id }
  ];

  const employees = [];
  const employeePassword = 'employee123';
  const employeeHash = await hashPassword(employeePassword);

  for (const data of employeesData) {
    let employee = userModel.findByEmail(data.email);
    if (!employee) {
      employee = userModel.createWithHash({
        email: data.email,
        password_hash: employeeHash,
        first_name: data.firstName,
        last_name: data.lastName,
        role: UserRole.EMPLOYEE,
        team_id: data.teamId
      });
      console.log(`Employee created: ${data.email} / employee123`);
    } else {
      console.log(`Employee already exists: ${data.email}`);
    }
    employees.push(employee);
  }

  console.log('\nGenerating badges and sessions (last 30 days)...');

  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  let totalBadgesCreated = 0;
  let totalSessionsCreated = 0;

  const allWorkers = [...employees, ...managers];

  for (const user of allWorkers) {
    for (let day = 0; day < 30; day++) {
      const date = new Date(thirtyDaysAgo.getTime() + day * 24 * 60 * 60 * 1000);
      
      if (date.getDay() === 0 || date.getDay() === 6) {
        continue;
      }

      if (Math.random() < 0.9) {
        const userTeam = teamModel.findById(user.team_id!);
        
        let startHour = userTeam?.type === TeamType.DAY 
          ? 8 + Math.floor(Math.random() * 2)
          : 20 + Math.floor(Math.random() * 2);
        
        const startMinute = Math.floor(Math.random() * 60);
        
        const startTime = new Date(date);
        startTime.setHours(startHour, startMinute, 0, 0);

        const workHours = 7 + Math.random() * 2;
        const endTime = new Date(startTime.getTime() + workHours * 60 * 60 * 1000);

        const existingSessions = sessionModel.findByUserId(user.id, 100);
        const sessionExists = existingSessions.some(s => {
          const sDate = new Date(s.start_time);
          return sDate.toDateString() === date.toDateString();
        });

        if (!sessionExists) {
          const badgeIn = badgeModel.create(
            user.id,
            BadgeType.IN,
            startTime.toISOString().replace('T', ' ').substring(0, 19)
          );

          const session = sessionModel.create(
            user.id,
            badgeIn.id,
            startTime.toISOString().replace('T', ' ').substring(0, 19)
          );

          const badgeOut = badgeModel.create(
            user.id,
            BadgeType.OUT,
            endTime.toISOString().replace('T', ' ').substring(0, 19)
          );

          sessionModel.closeSession(
            session.id,
            badgeOut.id,
            endTime.toISOString().replace('T', ' ').substring(0, 19)
          );

          totalBadgesCreated += 2;
          totalSessionsCreated += 1;
        }
      }
    }
  }

  console.log(`Generated ${totalBadgesCreated} badges and ${totalSessionsCreated} sessions`);

  console.log('\n========================================');
  console.log('DATABASE SEEDING COMPLETED!');
  console.log('========================================\n');
  console.log('ADMIN:');
  console.log('  Email: admin@timemanager.com');
  console.log('  Password: admin123\n');
  console.log('MANAGERS:');
  console.log('  manager.day@timemanager.com / manager123');
  console.log('  manager.night@timemanager.com / manager123\n');
  console.log('EMPLOYEES (10 total):');
  console.log('  alice.bernard@timemanager.com / employee123');
  console.log('  bob.leroy@timemanager.com / employee123');
  console.log('  ...and 8 more\n');
  console.log('STATS:');
  console.log(`  Total users: ${userModel.count()}`);
  console.log(`  Total teams: ${teamModel.findAll().length}`);
  console.log(`  Total badges: ${totalBadgesCreated}`);
  console.log(`  Total sessions: ${totalSessionsCreated}`);
  console.log('\n========================================');
  console.log('Ready to test! Server is running on port 5000');
  console.log('========================================\n');
}

seedData().catch(error => {
  console.error('Seeding failed:', error);
  process.exit(1);
});
