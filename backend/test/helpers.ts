import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { db } from '../src/database/db.js';

// Cada arquivo de teste roda isolado: app novo e banco em memória novo (com o seed da usuária demo).
export const app = createApp();

export const DEMO = { email: 'gabriela@rhdigital.local', senha: '123456' };

export async function loginAs(email = DEMO.email, senha = DEMO.senha) {
  const res = await request(app).post('/api/auth/login').send({ email, senha });
  return res.body.token as string;
}

export function createUser(name: string, email: string, senha = 'senha123') {
  db.prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)').run(name, email, bcrypt.hashSync(senha, 4));
  return loginAs(email, senha);
}

export function tokenFor(userId: number) {
  return jwt.sign({}, 'test-secret', { subject: String(userId), expiresIn: '1h' });
}

export const auth = (token: string) => ({ Authorization: `Bearer ${token}` });
