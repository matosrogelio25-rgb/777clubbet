import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { env } from 'node:process';

export interface DatabaseCredentials {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
}

function parseFromDatabaseUrl(urlString: string): DatabaseCredentials | null {
  try {
    const parsed = new URL(urlString);
    const database = parsed.pathname.replace(/^\/+/, '');
    if (!parsed.hostname || !parsed.username || !database) {
      return null;
    }
    return {
      host: parsed.hostname,
      port: parsed.port ? Number(parsed.port) : 3306,
      user: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      database,
    };
  } catch {
    return null;
  }
}

export function getDatabaseCredentials(): DatabaseCredentials {
  const host = env.DB_HOST;
  const user = env.DB_USER;
  const password = env.DB_PASS ?? env.DB_PASSWORD;
  const database = env.DB_NAME;
  const port = env.DB_PORT ? Number(env.DB_PORT) : 3306;

  if (host && user && password !== undefined && database) {
    return { host, port, user, password, database };
  }

  if (env.DATABASE_URL) {
    const fromUrl = parseFromDatabaseUrl(env.DATABASE_URL);
    if (fromUrl) {
      return fromUrl;
    }
  }

  const configPath = join(env.NOMAD_TASK_DIR || '/local', 'config.json');
  if (!existsSync(configPath)) {
    throw new Error(
      `Database configuration not found. Set DB_HOST, DB_PORT, DB_USER, DB_PASS, DB_NAME (or DATABASE_URL) or provide ${configPath}`
    );
  }

  const raw = JSON.parse(readFileSync(configPath, 'utf8'));
  const dbValue = raw?.DATABASE?.VALUE ?? raw;
  if (!dbValue?.host || !dbValue?.user || dbValue?.password === undefined || !dbValue?.database) {
    throw new Error('Invalid config.json: Missing required database credentials');
  }

  return {
    host: String(dbValue.host),
    port: Number(dbValue.port || 3306),
    user: String(dbValue.user),
    password: String(dbValue.password),
    database: String(dbValue.database),
  };
}
