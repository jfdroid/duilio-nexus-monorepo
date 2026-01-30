const { PrismaClient } = require('../packages/db/src/index.js');

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 Verificando workflows no banco...\n');
  
  // Buscar usuário jdroid
  const users = await prisma.user.findMany({
    where: {
      email: { contains: 'jdroid' },
    },
    include: {
      workflows: true,
    },
  });
  
  console.log(`👥 Usuários encontrados: ${users.length}`);
  users.forEach((u) => {
    console.log(`\n   Email: ${u.email}`);
    console.log(`   ID: ${u.id}`);
    console.log(`   Workflows: ${u.workflows.length}`);
    u.workflows.forEach((w) => {
      console.log(`      - ${w.name} (${w.id})`);
    });
  });
  
  // Todos os workflows
  const allWorkflows = await prisma.workflow.findMany({
    include: { user: { select: { email: true } } },
  });
  
  console.log(`\n📊 Total de workflows no sistema: ${allWorkflows.length}`);
  allWorkflows.forEach((w) => {
    console.log(`   - "${w.name}" (usuário: ${w.user.email})`);
  });
  
  await prisma.$disconnect();
}

main().catch(console.error);
