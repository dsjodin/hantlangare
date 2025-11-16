import { DataSource } from 'typeorm';
import { Company } from '../../companies/entities/company.entity';
import { Site } from '../../sites/entities/site.entity';
import { User } from '../../users/entities/user.entity';
import { UserSite } from '../../sites/entities/user-site.entity';
import { AuthSettings } from '../../auth/entities/auth-settings.entity';
import { SiteAuthSettings } from '../../auth/entities/site-auth-settings.entity';
import { UserRole } from '../../common/enums/user-role.enum';

export async function runInitialSeed(dataSource: DataSource): Promise<void> {
  const companyRepository = dataSource.getRepository(Company);
  const siteRepository = dataSource.getRepository(Site);
  const userRepository = dataSource.getRepository(User);
  const userSiteRepository = dataSource.getRepository(UserSite);
  const authSettingsRepository = dataSource.getRepository(AuthSettings);
  const siteAuthSettingsRepository = dataSource.getRepository(SiteAuthSettings);

  // Check if data already exists
  const existingCompanies = await companyRepository.count();
  if (existingCompanies > 0) {
    console.log('Database already seeded, skipping initial seed');
    return;
  }

  console.log('Running initial seed...');

  // Create global auth settings
  const authSettings = authSettingsRepository.create({
    enableCookie: true,
    enableMagicLink: true,
    enableQuickSelect: true,
    requirePin: false,
    magicLinkExpiryMinutes: 15,
  });
  await authSettingsRepository.save(authSettings);
  console.log('Created global auth settings');

  // Create test companies
  const companies = [
    {
      name: 'Acme Construction AB',
      address: 'Storgatan 1, 111 22 Stockholm',
      phone: '+46812345678',
      email: 'info@acme-construction.se',
      orgNumber: '556677-1122',
    },
    {
      name: 'Nordic Builders AB',
      address: 'Kungsgatan 45, 411 15 Göteborg',
      phone: '+46312345678',
      email: 'info@nordic-builders.se',
      orgNumber: '556677-3344',
    },
    {
      name: 'Swedish Engineering AB',
      address: 'Drottninggatan 23, 211 36 Malmö',
      phone: '+46402345678',
      email: 'info@swedish-engineering.se',
      orgNumber: '556677-5566',
    },
  ];

  const createdCompanies = [];
  for (const companyData of companies) {
    const company = companyRepository.create(companyData);
    const savedCompany = await companyRepository.save(company);
    createdCompanies.push(savedCompany);
    console.log(`Created company: ${savedCompany.name}`);
  }

  // Create test sites
  const sites = [
    {
      code: 'SITE001',
      name: 'Stockholm Construction Site',
      address: 'Byggvägen 10, Stockholm',
      description: 'Main construction site in Stockholm',
      companyId: createdCompanies[0].id,
    },
    {
      code: 'SITE002',
      name: 'Gothenburg Infrastructure Project',
      address: 'Hamnvägen 5, Göteborg',
      description: 'Infrastructure development project',
      companyId: createdCompanies[1].id,
    },
    {
      code: 'SITE003',
      name: 'Malmö Renovation Site',
      address: 'Renoveringsvägen 3, Malmö',
      description: 'Building renovation project',
      companyId: createdCompanies[2].id,
    },
  ];

  const createdSites = [];
  for (const siteData of sites) {
    const site = siteRepository.create(siteData);
    const savedSite = await siteRepository.save(site);
    createdSites.push(savedSite);
    console.log(`Created site: ${savedSite.name} (${savedSite.code})`);

    // Create site-specific auth settings
    const siteAuthSettings = siteAuthSettingsRepository.create({
      siteId: savedSite.id,
      enableCookie: true,
      enableMagicLink: true,
      enableQuickSelect: true,
      requirePin: false,
      magicLinkExpiryMinutes: 15,
    });
    await siteAuthSettingsRepository.save(siteAuthSettings);
  }

  // Create test users
  const users = [
    {
      email: 'admin@tidlogg.local',
      name: 'Admin User',
      phone: '+46701234567',
      role: UserRole.ADMIN,
      companyId: createdCompanies[0].id,
    },
    {
      email: 'worker1@tidlogg.local',
      name: 'Erik Andersson',
      phone: '+46701234568',
      role: UserRole.WORKER,
      pin: '1234',
      companyId: createdCompanies[0].id,
    },
    {
      email: 'worker2@tidlogg.local',
      name: 'Anna Svensson',
      phone: '+46701234569',
      role: UserRole.WORKER,
      pin: '5678',
      companyId: createdCompanies[1].id,
    },
    {
      email: 'manager@tidlogg.local',
      name: 'Manager User',
      phone: '+46701234570',
      role: UserRole.MANAGER,
      companyId: createdCompanies[1].id,
    },
  ];

  const createdUsers = [];
  for (const userData of users) {
    const user = userRepository.create(userData);
    const savedUser = await userRepository.save(user);
    createdUsers.push(savedUser);
    console.log(`Created user: ${savedUser.name} (${savedUser.email}) - ${savedUser.role}`);
  }

  // Assign workers to sites
  const userSiteAssignments = [
    { userId: createdUsers[1].id, siteId: createdSites[0].id }, // Erik -> SITE001
    { userId: createdUsers[1].id, siteId: createdSites[1].id }, // Erik -> SITE002
    { userId: createdUsers[2].id, siteId: createdSites[1].id }, // Anna -> SITE002
    { userId: createdUsers[2].id, siteId: createdSites[2].id }, // Anna -> SITE003
  ];

  for (const assignment of userSiteAssignments) {
    const userSite = userSiteRepository.create(assignment);
    await userSiteRepository.save(userSite);
    console.log(`Assigned user ${assignment.userId} to site ${assignment.siteId}`);
  }

  console.log('Initial seed completed successfully!');
  console.log('');
  console.log('Test accounts:');
  console.log('  Admin: admin@tidlogg.local');
  console.log('  Manager: manager@tidlogg.local');
  console.log('  Worker 1: worker1@tidlogg.local (PIN: 1234)');
  console.log('  Worker 2: worker2@tidlogg.local (PIN: 5678)');
  console.log('');
  console.log('Test sites: SITE001, SITE002, SITE003');
}
