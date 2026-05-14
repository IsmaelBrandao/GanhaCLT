import "dotenv/config";
import bcrypt from "bcryptjs";
import cors from "cors";
import express from "express";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const { Pool } = pg;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const port = Number(process.env.PORT ?? 48787);
const jwtSecret = process.env.JWT_SECRET ?? "local-secret-change-me";
const databaseUrl = process.env.DATABASE_URL;
const app = express();

app.use(express.json({ limit: "1mb" }));
app.use(
  cors({
    origin: [/^http:\/\/127\.0\.0\.1:\d+$/, /^http:\/\/localhost:\d+$/],
    credentials: true,
  }),
);

const store = databaseUrl ? createPostgresStore(databaseUrl) : createJsonStore();
await store.init();

function signToken(user) {
  return jwt.sign({ sub: user.id, email: user.email }, jwtSecret, { expiresIn: "30d" });
}

function publicUser(user) {
  return { id: user.id, email: user.email };
}

function authenticate(request, response, next) {
  const header = request.headers.authorization ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) {
    response.status(401).json({ message: "Entre para continuar." });
    return;
  }

  try {
    request.user = jwt.verify(token, jwtSecret);
    next();
  } catch {
    response.status(401).json({ message: "Sua sessão expirou. Entre novamente." });
  }
}

app.get("/api/health", (_request, response) => {
  response.json({ ok: true });
});

app.post("/api/auth/signup", async (request, response) => {
  const email = String(request.body.email ?? "").trim().toLowerCase();
  const password = String(request.body.password ?? "");
  if (!email || password.length < 6) {
    response.status(400).json({ message: "Informe um email válido e uma senha com pelo menos 6 caracteres." });
    return;
  }

  try {
    const existing = await store.findUserByEmail(email);
    if (existing) {
      response.status(409).json({ message: "Já existe uma conta com esse email." });
      return;
    }
    const user = await store.createUser(email, await bcrypt.hash(password, 12));
    response.status(201).json({ user: publicUser(user), token: signToken(user) });
  } catch (error) {
    console.error(error);
    response.status(500).json({ message: "Não foi possível criar sua conta agora." });
  }
});

app.post("/api/auth/signin", async (request, response) => {
  const email = String(request.body.email ?? "").trim().toLowerCase();
  const password = String(request.body.password ?? "");
  const user = await store.findUserByEmail(email);
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    response.status(401).json({ message: "Email ou senha incorretos." });
    return;
  }
  response.json({ user: publicUser(user), token: signToken(user) });
});

app.post("/api/auth/reset-password", async (_request, response) => {
  response.json({
    message: "Se esse email estiver cadastrado, enviaremos as instruções de recuperação.",
  });
});

app.get("/api/auth/me", authenticate, async (request, response) => {
  const user = await store.findUserById(request.user.sub);
  if (!user) {
    response.status(401).json({ message: "Sua sessão expirou. Entre novamente." });
    return;
  }
  response.json({ user: publicUser(user) });
});

app.get("/api/resumes", authenticate, async (request, response) => {
  response.json({ resumes: await store.listResumes(request.user.sub) });
});

app.get("/api/resumes/:id", authenticate, async (request, response) => {
  const resume = await store.getResume(request.user.sub, request.params.id);
  if (!resume) {
    response.status(404).json({ message: "Currículo não encontrado." });
    return;
  }
  response.json({ resume });
});

app.put("/api/resumes/:id", authenticate, async (request, response) => {
  const resume = {
    ...request.body,
    id: request.params.id,
    userId: request.user.sub,
    updatedAt: new Date().toISOString(),
  };
  response.json({ resume: await store.saveResume(request.user.sub, resume) });
});

app.delete("/api/resumes/:id", authenticate, async (request, response) => {
  await store.deleteResume(request.user.sub, request.params.id);
  response.status(204).end();
});

const distDir = path.join(rootDir, "dist");
app.use(express.static(distDir));
app.get(/.*/, (_request, response) => {
  response.sendFile(path.join(distDir, "index.html"));
});

app.listen(port, () => {
  const localUrl = `http://localhost:${port}`;
  console.log("");
  console.log(`GanhaCLT rodando em ${localUrl}`);
  console.log(`API health check: ${localUrl}/api/health`);
  console.log("Abra o link acima no navegador para usar o app.");
  console.log("");
});

function createPostgresStore(connectionString) {
  const pool = new Pool({ connectionString });
  return {
    async init() {
      await pool.query(`
        create extension if not exists "pgcrypto";

        create table if not exists app_users (
          id uuid primary key default gen_random_uuid(),
          email text not null unique,
          password_hash text not null,
          created_at timestamptz not null default now(),
          updated_at timestamptz not null default now()
        );

        create table if not exists resumes (
          id uuid primary key,
          user_id uuid not null references app_users(id) on delete cascade,
          title text not null,
          template_id text not null,
          palette_id text not null,
          locale text not null default 'pt-BR',
          content jsonb not null,
          fit jsonb not null,
          created_at timestamptz not null,
          updated_at timestamptz not null
        );

        create index if not exists resumes_user_updated_idx on resumes(user_id, updated_at desc);
      `);
    },
    async findUserByEmail(email) {
      const result = await pool.query("select * from app_users where email = $1", [email]);
      return result.rows[0] ? rowToUser(result.rows[0]) : null;
    },
    async findUserById(id) {
      const result = await pool.query("select * from app_users where id = $1", [id]);
      return result.rows[0] ? rowToUser(result.rows[0]) : null;
    },
    async createUser(email, passwordHash) {
      const result = await pool.query(
        "insert into app_users (email, password_hash) values ($1, $2) returning *",
        [email, passwordHash],
      );
      return rowToUser(result.rows[0]);
    },
    async listResumes(userId) {
      const result = await pool.query("select * from resumes where user_id = $1 order by updated_at desc", [userId]);
      return result.rows.map(rowToResume);
    },
    async getResume(userId, id) {
      const result = await pool.query("select * from resumes where user_id = $1 and id = $2", [userId, id]);
      return result.rows[0] ? rowToResume(result.rows[0]) : null;
    },
    async saveResume(userId, resume) {
      await pool.query(
        `insert into resumes (id, user_id, title, template_id, palette_id, locale, content, fit, created_at, updated_at)
         values ($1, $2, $3, $4, $5, $6, $7::jsonb, $8::jsonb, $9, $10)
         on conflict (id) do update set
           title = excluded.title,
           template_id = excluded.template_id,
           palette_id = excluded.palette_id,
           locale = excluded.locale,
           content = excluded.content,
           fit = excluded.fit,
           updated_at = excluded.updated_at
         where resumes.user_id = excluded.user_id`,
        [
          resume.id,
          userId,
          resume.title,
          resume.templateId,
          resume.paletteId,
          resume.locale,
          JSON.stringify(resume.content),
          JSON.stringify(resume.fit),
          resume.createdAt,
          resume.updatedAt,
        ],
      );
      return resume;
    },
    async deleteResume(userId, id) {
      await pool.query("delete from resumes where user_id = $1 and id = $2", [userId, id]);
    },
  };
}

function createJsonStore() {
  const dataDir = path.join(rootDir, "server", ".data");
  const dataFile = path.join(dataDir, "db.json");
  async function readDb() {
    try {
      return JSON.parse(await readFile(dataFile, "utf8"));
    } catch {
      return { users: [], resumes: [] };
    }
  }
  async function writeDb(db) {
    await mkdir(dataDir, { recursive: true });
    await writeFile(dataFile, JSON.stringify(db, null, 2));
  }
  return {
    async init() {
      await writeDb(await readDb());
    },
    async findUserByEmail(email) {
      return (await readDb()).users.find((user) => user.email === email) ?? null;
    },
    async findUserById(id) {
      return (await readDb()).users.find((user) => user.id === id) ?? null;
    },
    async createUser(email, passwordHash) {
      const db = await readDb();
      const user = {
        id: randomUUID(),
        email,
        passwordHash,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      db.users.push(user);
      await writeDb(db);
      return user;
    },
    async listResumes(userId) {
      return (await readDb()).resumes.filter((resume) => resume.userId === userId).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    },
    async getResume(userId, id) {
      return (await readDb()).resumes.find((resume) => resume.userId === userId && resume.id === id) ?? null;
    },
    async saveResume(userId, resume) {
      const db = await readDb();
      const index = db.resumes.findIndex((item) => item.userId === userId && item.id === resume.id);
      if (index >= 0) db.resumes[index] = resume;
      else db.resumes.push(resume);
      await writeDb(db);
      return resume;
    },
    async deleteResume(userId, id) {
      const db = await readDb();
      db.resumes = db.resumes.filter((resume) => resume.userId !== userId || resume.id !== id);
      await writeDb(db);
    },
  };
}

function rowToUser(row) {
  return {
    id: row.id,
    email: row.email,
    passwordHash: row.password_hash,
    createdAt: row.created_at?.toISOString?.() ?? row.created_at,
    updatedAt: row.updated_at?.toISOString?.() ?? row.updated_at,
  };
}

function rowToResume(row) {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    templateId: row.template_id,
    paletteId: row.palette_id,
    locale: row.locale,
    content: row.content,
    fit: row.fit,
    createdAt: row.created_at?.toISOString?.() ?? row.created_at,
    updatedAt: row.updated_at?.toISOString?.() ?? row.updated_at,
  };
}
