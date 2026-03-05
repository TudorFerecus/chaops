import prisma from './db';

async function main() {
  console.log('\n\nstart seeding\n\n');


  await prisma.attackJob.deleteMany();
  await prisma.container.deleteMany();
  await prisma.agent.deleteMany();
  await prisma.user.deleteMany();
  await prisma.organization.deleteMany();
  
  console.log('database cleared');

  const org = await prisma.organization.create({
    data: {
      name: 'corp demo',
    }
  });
  console.log(`created Org: ${org.name}`);

  const keycloakUserId = 'f47ac10b-58cc-4372-a567-0e02b2c3d479';
  
  const user = await prisma.user.create({
    data: {
      id: keycloakUserId,
      email: 'admin@demo.com',
      organizationId: org.id
    }
  });
  console.log(`created user: ${user.email}`);

  const agent = await prisma.agent.create({
    data: {
      id: '057ca768-7062-4d01-8541-046b28263944',
      name: 'production-db-server',
      ipAddress: '10.0.0.5',
      secretKey: 'deadbeef-7b5d-4a4f-8f3b-9c9f1e1e1e1e',
      status: 'ONLINE',
      organizationId: org.id,
      containers: {
        create: [
          {
            name: 'postgres_main',
            image: 'postgres:15',
            state: 'running',
            dockerId: 'sha256:123456789abc'
          },
          {
            name: 'nginx_proxy',
            image: 'nginx:latest',
            state: 'running',
            dockerId: 'sha256:987654321xyz'
          }
        ]
      }
    }
  });
  console.log(`created agent: ${agent.name}`);

  await prisma.attackJob.create({
    data: {
      targetContainerName: 'postgres_main',
      attackType: 'NETWORK_LATENCY',
      status: 'COMPLETED',
      configuration: { delay: '500ms', duration: '10s' },
      logs: 'Applied 500ms latency via Pumba.\n',
      agentId: agent.id,
      createdBy: user.id
    }
  });
  console.log(`created sample Attack Job`);

  console.log('seeding finished successfully!\n\n');
}

main()
  .catch((e) => {
    console.error('seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });