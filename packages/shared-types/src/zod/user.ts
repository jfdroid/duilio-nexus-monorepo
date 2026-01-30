/**
 * Zod schemas for User and Authentication
 */

import { z } from 'zod';
import { UUIDSchema } from './common';

export const CreateUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().optional(),
});

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export const UserSchema = z.object({
  id: UUIDSchema,
  email: z.string().email(),
  name: z.string().nullable(),
  credits: z.number().int().min(0),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const UserResponseSchema = UserSchema.omit({});

export const JWTPayloadSchema = z.object({
  userId: UUIDSchema,
  email: z.string().email(),
  iat: z.number(),
  exp: z.number(),
});
