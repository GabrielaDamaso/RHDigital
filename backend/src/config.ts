import 'dotenv/config';

const DEFAULT_JWT_SECRET = 'dev-secret-change-me';
const nodeEnv = process.env.NODE_ENV ?? 'development';
const jwtSecret = process.env.JWT_SECRET ?? DEFAULT_JWT_SECRET;

if (nodeEnv === 'production' && jwtSecret === DEFAULT_JWT_SECRET) {
  throw new Error('JWT_SECRET precisa ser definido em produção.');
}

export const config = {
  nodeEnv,
  port: Number(process.env.PORT ?? 3333),
  jwtSecret,
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
  databaseFile: process.env.DATABASE_FILE ?? './data/rh-digital.db',
  geminiApiKey: process.env.GEMINI_API_KEY ?? '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-3.5-flash',
  frontendDist: process.env.FRONTEND_DIST ?? '../frontend/dist',
};
