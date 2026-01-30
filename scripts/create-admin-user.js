/**
 * Script para criar um usuário administrador
 * 
 * Uso: pnpm create:admin <email> <password> [name]
 * Exemplo: pnpm create:admin admin@admin.com senha123 "Admin User"
 * 
 * Ou diretamente: tsx scripts/create-admin-user.js <email> <password> [name]
 */

import { prisma } from '../packages/db/src/index.js';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env' });

async function createAdminUser() {
  // Get arguments or use defaults
  const email = process.argv[2] || 'admin@admin.com';
  const password = process.argv[3] || 'admin123456';
  const name = process.argv[4] || 'Administrador';
  
  // Validate email contains @admin
  if (!email.includes('@admin')) {
    console.log('⚠️  AVISO: O email não contém "@admin".');
    console.log('   Para ser reconhecido como admin, o email deve conter "@admin"');
    console.log('   Exemplos: admin@admin.com, teste@admin.com');
    console.log('');
  }

  console.log('\n🔧 Criando usuário administrador...');
  console.log(`   Email: ${email}`);
  console.log(`   Nome: ${name}`);
  console.log(`   Data/Hora: ${new Date().toLocaleString('pt-BR')}`);
  console.log('');

  try {
    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      console.log(`⚠️  Usuário ${email} já existe!`);
      console.log(`   ID: ${existingUser.id}`);
      console.log(`   Criado em: ${existingUser.createdAt.toLocaleString('pt-BR')}`);
      console.log(`   Créditos: ${existingUser.credits}`);
      console.log('');
      console.log('💡 Para atualizar a senha, delete o usuário e crie novamente.');
      console.log('   Ou use o admin dashboard para gerenciar o usuário.');
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        credits: parseInt(process.env.DEFAULT_CREDITS || '1000'),
      },
      select: {
        id: true,
        email: true,
        name: true,
        credits: true,
        createdAt: true,
      },
    });

    console.log('✅ Usuário administrador criado com sucesso!');
    console.log('');
    console.log('📋 Detalhes:');
    console.log(`   ID: ${user.id}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Nome: ${user.name}`);
    console.log(`   Créditos: ${user.credits}`);
    console.log(`   Criado em: ${user.createdAt.toLocaleString('pt-BR')}`);
    console.log('');
    console.log('🔐 Credenciais de login:');
    console.log(`   Email: ${email}`);
    console.log(`   Senha: ${password}`);
    console.log('');
    console.log('🌐 Acesse o admin dashboard:');
    console.log(`   http://localhost:3002/auth/login`);
    console.log('');
  } catch (error) {
    console.error('❌ Erro ao criar usuário:', error.message);
    if (error.code === 'P2002') {
      console.error('   O email já está em uso!');
    }
    process.exit(1);
  } finally {
    // Prisma client is singleton, don't disconnect
  }
}

createAdminUser().catch((error) => {
  console.error('❌ Erro fatal:', error);
  process.exit(1);
});
