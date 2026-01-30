/**
 * Authentication routes
 */

import { Type, type Static } from '@sinclair/typebox';
import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import bcrypt from 'bcrypt';
import { prisma } from '@nexus/db';

const RegisterSchema = Type.Object({
  email: Type.String({ format: 'email' }),
  password: Type.String({ minLength: 8 }),
  name: Type.Optional(Type.String()),
});

const LoginSchema = Type.Object({
  email: Type.String({ format: 'email' }),
  password: Type.String(),
});

export async function authRoutes(fastify: FastifyInstance) {
  // Register
  fastify.post(
    '/register',
    {
      schema: {
        body: RegisterSchema,
      },
    },
    async (request: FastifyRequest<{ Body: Static<typeof RegisterSchema> }>, reply: FastifyReply) => {
      const { email, password, name } = request.body;

      // Check if user exists
      const existingUser = await prisma.user.findUnique({
        where: { email },
      });

      if (existingUser) {
        return reply.status(400).send({ error: 'User already exists' });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create user
      const user = await prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          name,
          credits: parseInt(process.env.DEFAULT_CREDITS || '100'),
        },
        select: {
          id: true,
          email: true,
          name: true,
          credits: true,
          createdAt: true,
        },
      });

      // Generate JWT
      const token = fastify.jwt.sign({
        userId: user.id,
        email: user.email,
      });

      return { user, token };
    }
  );

  // Login
  fastify.post(
    '/login',
    {
      schema: {
        body: LoginSchema,
      },
    },
    async (request: FastifyRequest<{ Body: Static<typeof LoginSchema> }>, reply: FastifyReply) => {
      const { email, password } = request.body;

      // Find user
      const user = await prisma.user.findUnique({
        where: { email },
      });

      if (!user) {
        return reply.status(401).send({ error: 'Invalid credentials' });
      }

      // Verify password
      const isValid = await bcrypt.compare(password, user.password);

      if (!isValid) {
        return reply.status(401).send({ error: 'Invalid credentials' });
      }

      // Generate JWT
      const token = fastify.jwt.sign({
        userId: user.id,
        email: user.email,
      });

      return {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          credits: user.credits,
        },
        token,
      };
    }
  );
}
