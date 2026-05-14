import { z } from "zod";

export const templateIds = [
  "ats-classic",
  "sidebar-modern",
  "compact-clt",
  "first-job",
  "tech-projects",
  "aviation-complete",
  "executive",
] as const;

export const paletteIds = [
  "purple-pro",
  "blue-corporate",
  "petrol-green",
  "wine",
  "graphite",
  "mono",
  "olive",
  "navy",
] as const;

export type TemplateId = (typeof templateIds)[number];
export type PaletteId = (typeof paletteIds)[number];

export type Basics = {
  fullName?: string;
  headline?: string;
  photoUrl?: string;
  email?: string;
  phone?: string;
  address?: string;
  postalCode?: string;
  city?: string;
  linkedin?: string;
  portfolio?: string;
};

export type Experience = {
  company: string;
  role: string;
  location?: string;
  start: string;
  end?: string;
  current?: boolean;
  bullets: string[];
};

export type Education = {
  institution: string;
  course: string;
  start?: string;
  end?: string;
};

export type TechnicalCourse = {
  name: string;
  institution?: string;
  workload?: string;
  start?: string;
  end?: string;
};

export type ResumeContent = {
  basics: Basics;
  objective?: string;
  summary?: string;
  experiences: Experience[];
  education: Education[];
  technicalCourses: TechnicalCourse[];
  personalDetails: string[];
  documents: string[];
  skills: string[];
  languages: Array<{ name: string; level: string }>;
  certifications: Array<{ name: string; issuer?: string; year?: string }>;
  projects: Array<{ name: string; description?: string; bullets: string[] }>;
  extras: Array<{ title: string; items: string[] }>;
};

export type FitState = {
  mode: "auto";
  status: "fits" | "overflow";
  compactLevel: 0 | 1 | 2 | 3;
  scale: number;
  pressure: number;
};

export type ResumeDocument = {
  id: string;
  userId: string;
  title: string;
  templateId: TemplateId;
  paletteId: PaletteId;
  locale: "pt-BR";
  content: ResumeContent;
  fit: FitState;
  createdAt: string;
  updatedAt: string;
};

export type AppUser = {
  id: string;
  email: string;
};

export type TemplateMeta = {
  id: TemplateId;
  name: string;
  description: string;
  atsLevel: "max" | "high" | "medium";
};

export type Palette = {
  id: PaletteId;
  name: string;
  primary: string;
  primaryText: string;
  accent: string;
  text: string;
  muted: string;
  surface: string;
};

export const templates: TemplateMeta[] = [
  {
    id: "ats-classic",
    name: "ATS Classic",
    description: "Uma coluna, limpo e mais seguro para sistemas de triagem.",
    atsLevel: "max",
  },
  {
    id: "sidebar-modern",
    name: "Sidebar Modern",
    description: "Versão corrigida do PDF antigo: barra lateral, ícones e texto real.",
    atsLevel: "medium",
  },
  {
    id: "compact-clt",
    name: "Compact CLT",
    description: "Direto, denso e bom para vagas operacionais, atendimento e administrativo.",
    atsLevel: "high",
  },
  {
    id: "first-job",
    name: "Primeiro Emprego",
    description: "Valoriza formação, cursos, habilidades e projetos quando há pouca experiência.",
    atsLevel: "high",
  },
  {
    id: "tech-projects",
    name: "Tech Projects",
    description: "Experiência, projetos e stack técnica com leitura rápida.",
    atsLevel: "high",
  },
  {
    id: "aviation-complete",
    name: "Aviação Completo",
    description: "Modelo completo para comissária de bordo, com foto opcional e documentos.",
    atsLevel: "high",
  },
  {
    id: "executive",
    name: "Executive",
    description: "Resumo forte, cargos de lideranca e resultados mensuraveis.",
    atsLevel: "high",
  },
];

export const palettes: Palette[] = [
  {
    id: "purple-pro",
    name: "Roxo profissional",
    primary: "#8f2da8",
    primaryText: "#ffffff",
    accent: "#a235b9",
    text: "#171717",
    muted: "#5f5f66",
    surface: "#ffffff",
  },
  {
    id: "blue-corporate",
    name: "Azul corporativo",
    primary: "#1f5f9d",
    primaryText: "#ffffff",
    accent: "#2b77bc",
    text: "#111827",
    muted: "#5b6472",
    surface: "#ffffff",
  },
  {
    id: "petrol-green",
    name: "Verde petroleo",
    primary: "#11645c",
    primaryText: "#ffffff",
    accent: "#168879",
    text: "#16201f",
    muted: "#5b6664",
    surface: "#ffffff",
  },
  {
    id: "wine",
    name: "Vinho discreto",
    primary: "#7b1f3a",
    primaryText: "#ffffff",
    accent: "#9b2f4b",
    text: "#1f171a",
    muted: "#665b60",
    surface: "#ffffff",
  },
  {
    id: "graphite",
    name: "Grafite",
    primary: "#30343b",
    primaryText: "#ffffff",
    accent: "#555d68",
    text: "#14171b",
    muted: "#5f6670",
    surface: "#ffffff",
  },
  {
    id: "mono",
    name: "Preto e cinza",
    primary: "#111111",
    primaryText: "#ffffff",
    accent: "#4d4d4d",
    text: "#101010",
    muted: "#666666",
    surface: "#ffffff",
  },
  {
    id: "olive",
    name: "Oliva",
    primary: "#5f6f3a",
    primaryText: "#ffffff",
    accent: "#788c49",
    text: "#171a12",
    muted: "#616857",
    surface: "#ffffff",
  },
  {
    id: "navy",
    name: "Azul-marinho",
    primary: "#17345d",
    primaryText: "#ffffff",
    accent: "#23558d",
    text: "#111827",
    muted: "#5b6472",
    surface: "#ffffff",
  },
];

export const basicsSchema = z.object({
  fullName: z.string().max(120).optional().or(z.literal("")),
  headline: z.string().max(100).optional(),
  photoUrl: z.string().max(500).optional(),
  email: z.string().email("Email invalido.").optional().or(z.literal("")),
  phone: z.string().max(40).optional(),
  address: z.string().max(180).optional(),
  postalCode: z.string().max(40).optional(),
  city: z.string().max(80).optional(),
  linkedin: z.string().max(120).optional(),
  portfolio: z.string().max(120).optional(),
});

export const resumeContentSchema: z.ZodType<ResumeContent> = z.object({
  basics: basicsSchema,
  objective: z.string().max(300).optional(),
  summary: z.string().max(700).optional(),
  experiences: z.array(
    z.object({
      company: z.string(),
      role: z.string(),
      location: z.string().optional(),
      start: z.string(),
      end: z.string().optional(),
      current: z.boolean().optional(),
      bullets: z.array(z.string()),
    }),
  ),
  education: z.array(
    z.object({
      institution: z.string(),
      course: z.string(),
      start: z.string().optional(),
      end: z.string().optional(),
    }),
  ),
  technicalCourses: z.array(
    z.object({
      name: z.string(),
      institution: z.string().optional(),
      workload: z.string().optional(),
      start: z.string().optional(),
      end: z.string().optional(),
    }),
  ),
  personalDetails: z.array(z.string()),
  documents: z.array(z.string()),
  skills: z.array(z.string()),
  languages: z.array(z.object({ name: z.string(), level: z.string() })),
  certifications: z.array(
    z.object({
      name: z.string(),
      issuer: z.string().optional(),
      year: z.string().optional(),
    }),
  ),
  projects: z.array(
    z.object({
      name: z.string(),
      description: z.string().optional(),
      bullets: z.array(z.string()),
    }),
  ),
  extras: z.array(z.object({ title: z.string(), items: z.array(z.string()) })),
});

export const defaultFit: FitState = {
  mode: "auto",
  status: "fits",
  compactLevel: 0,
  scale: 1,
  pressure: 0,
};

export const sampleContent: ResumeContent = {
  basics: {
    fullName: "Emilly Beatriz dos Santos Mira",
    headline: "Atendente | Atendimento ao cliente",
    photoUrl: "",
    email: "emyybeatriz2801@gmail.com",
    phone: "(12) 9 9208-2871",
    address: "",
    postalCode: "",
    city: "Jacareí - SP",
    linkedin: "",
    portfolio: "",
  },
  objective: "",
  summary:
    "Busco uma oportunidade de emprego que permita desenvolver minhas habilidades técnicas e me proporcione desafios para evoluir como profissional.",
  experiences: [
    {
      role: "Atendente",
      company: "SMART TELAS",
      start: "Atual",
      end: "",
      current: true,
      bullets: ["Cadastro de itens", "Atendimento ao cliente", "Reposição de estoque"],
    },
  ],
  education: [
    {
      course: "Ensino medio",
      institution: "E. E. Antonio Jose de Siqueira",
      start: "02/2022",
      end: "12/2024",
    },
  ],
  technicalCourses: [],
  personalDetails: [],
  documents: [],
  skills: ["Boa comunicação verbal e escrita", "Proatividade", "Paciência", "Organização"],
  languages: [{ name: "Inglês Norte-Americano", level: "Leitura, escrita e fala avançadas" }],
  certifications: [],
  projects: [],
  extras: [],
};

export const aviationSampleContent: ResumeContent = {
  basics: {
    fullName: "Emilly Beatriz dos Santos Mira",
    headline: "Comissária de Bordo",
    photoUrl: "",
    email: "emyybeatriz2801@gmail.com",
    phone: "(12) 9 9208-2871",
    address: "Rua Modesta Barrios Miguelis, 135, Vila Sao Joao",
    postalCode: "CEP - 12341-220",
    city: "Jacareí - SP",
    linkedin: "",
    portfolio: "",
  },
  objective: "Atuar como Comissária de Bordo.",
  summary:
    "Possuo facilidade com o atendimento ao público, com foco em comunicação clara, organização e resolução de demandas. Tenho perfil calmo, com boa postura e atenção a procedimentos, trabalho em equipe e atendimento ao passageiro. Nível avançado no idioma inglês.",
  experiences: [
    {
      role: "Atendimento ao público",
      company: "SMART TELAS",
      start: "2025",
      end: "",
      current: true,
      bullets: [],
    },
  ],
  education: [
    {
      course: "Ensino medio",
      institution: "E. E. Antonio Jose de Siqueira",
      start: "02/2022",
      end: "12/2024",
    },
  ],
  technicalCourses: [
    {
      name: "Curso de Comissária de Voo",
      institution: "Centro de Instrução de Aviação Civil Aero São José dos Campos",
      workload: "212 horas",
      start: "18/08/2025",
      end: "18/12/2025",
    },
  ],
  personalDetails: [
    "Altura: 1.69, peso: 69 kg",
    "Olhos castanhos-escuros, cabelo ondulado castanho-escuro",
    "Brasileira - Solteira - Idade 19 anos",
  ],
  documents: [
    "CMA - validade: 21/01/2031",
    "Exame teorico ANAC (CMS) - 09/01/2026",
    "Passaporte: GN240397 - validade 22/12/2035",
  ],
  skills: ["Comunicação clara", "Organização", "Atendimento ao passageiro", "Trabalho em equipe"],
  languages: [{ name: "Inglês", level: "Nível avançado (fluente)" }],
  certifications: [],
  projects: [],
  extras: [],
};

const apiBaseUrl = import.meta.env.VITE_API_URL?.replace(/\/$/, "") ?? "/api";
const sessionKey = "ganhaclt:session";

export function createResume(userId: string, templateId: TemplateId = "sidebar-modern"): ResumeDocument {
  const now = new Date().toISOString();
  const content = templateId === "aviation-complete" ? aviationSampleContent : sampleContent;
  return {
    id: createId(),
    userId,
    title: templateId === "aviation-complete" ? "Currículo aviação" : "Currículo principal",
    templateId,
    paletteId: templateId === "ats-classic" || templateId === "aviation-complete" ? "mono" : "purple-pro",
    locale: "pt-BR",
    content: structuredCloneSafe(content),
    fit: defaultFit,
    createdAt: now,
    updatedAt: now,
  };
}

export function createEmptyExperience(): Experience {
  return {
    company: "",
    role: "",
    start: "",
    end: "",
    bullets: [""],
  };
}

export function createEmptyEducation(): Education {
  return {
    institution: "",
    course: "",
    start: "",
    end: "",
  };
}

export function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  const segments = [8, 4, 4, 4, 12].map((length) => randomHex(length));
  segments[2] = `4${segments[2].slice(1)}`;
  segments[3] = `${((parseInt(segments[3][0], 16) & 0x3) | 0x8).toString(16)}${segments[3].slice(1)}`;
  return `${segments[0]}-${segments[1]}-${segments[2]}-${segments[3]}-${segments[4]}`;
}

export function normalizeContent(content: ResumeContent): ResumeContent {
  return {
    ...content,
    basics: {
      ...content.basics,
      fullName: (content.basics.fullName ?? "").trim(),
      headline: content.basics.headline?.trim(),
      photoUrl: content.basics.photoUrl?.trim(),
      email: content.basics.email?.trim(),
      phone: content.basics.phone?.trim(),
      address: content.basics.address?.trim(),
      postalCode: content.basics.postalCode?.trim(),
      city: content.basics.city?.trim(),
      linkedin: content.basics.linkedin?.trim(),
      portfolio: content.basics.portfolio?.trim(),
    },
    objective: content.objective?.trim(),
    summary: content.summary?.trim(),
    experiences: (content.experiences ?? []).map((experience) => ({
      ...experience,
      company: (experience.company ?? "").trim(),
      role: (experience.role ?? "").trim(),
      location: experience.location?.trim(),
      start: (experience.start ?? "").trim(),
      end: experience.end?.trim(),
      bullets: (experience.bullets ?? []).map((bullet) => bullet.trim()).filter(Boolean),
    })),
    education: (content.education ?? []).map((item) => ({
      ...item,
      course: item.course.trim(),
      institution: item.institution.trim(),
      start: item.start?.trim(),
      end: item.end?.trim(),
    })),
    technicalCourses: (content.technicalCourses ?? []).map((item) => ({
      name: (item.name ?? "").trim(),
      institution: item.institution?.trim(),
      workload: item.workload?.trim(),
      start: item.start?.trim(),
      end: item.end?.trim(),
    })),
    personalDetails: (content.personalDetails ?? []).map((item) => item.trim()).filter(Boolean),
    documents: (content.documents ?? []).map((item) => item.trim()).filter(Boolean),
    skills: (content.skills ?? []).map((skill) => skill.trim()).filter(Boolean),
    languages: (content.languages ?? []).filter((language) => language.name.trim() || language.level.trim()),
    certifications: (content.certifications ?? []).filter((cert) => cert.name.trim()),
    projects: (content.projects ?? []).map((project) => ({
      ...project,
      bullets: (project.bullets ?? []).map((bullet) => bullet.trim()).filter(Boolean),
    })),
    extras: (content.extras ?? []).map((extra) => ({
      ...extra,
      items: (extra.items ?? []).map((item) => item.trim()).filter(Boolean),
    })),
  };
}

export function estimateResumePressure(content: ResumeContent): number {
  const text = [
    content.basics.fullName,
    content.basics.headline,
    content.basics.address,
    content.basics.postalCode,
    content.summary,
    content.objective,
    ...(content.personalDetails ?? []),
    ...(content.documents ?? []),
    ...(content.skills ?? []),
    ...(content.experiences ?? []).flatMap((item) => [
      item.company,
      item.role,
      item.location,
      item.start,
      item.end,
      ...(item.bullets ?? []),
    ]),
    ...(content.education ?? []).flatMap((item) => [item.course, item.institution, item.start, item.end]),
    ...(content.technicalCourses ?? []).flatMap((item) => [
      item.name,
      item.institution,
      item.workload,
      item.start,
      item.end,
    ]),
    ...(content.languages ?? []).flatMap((item) => [item.name, item.level]),
    ...(content.certifications ?? []).flatMap((item) => [item.name, item.issuer, item.year]),
    ...(content.projects ?? []).flatMap((item) => [item.name, item.description, ...(item.bullets ?? [])]),
    ...(content.extras ?? []).flatMap((item) => [item.title, ...(item.items ?? [])]),
  ]
    .filter(Boolean)
    .join(" ");

  const sectionWeight =
    (content.experiences ?? []).length * 110 +
    (content.education ?? []).length * 80 +
    (content.technicalCourses ?? []).length * 75 +
    (content.personalDetails ?? []).length * 28 +
    (content.documents ?? []).length * 36 +
    (content.projects ?? []).length * 100 +
    (content.certifications ?? []).length * 50 +
    (content.languages ?? []).length * 45 +
    (content.extras ?? []).length * 60;

  return text.length + sectionWeight;
}

export function estimateFitFromContent(content: ResumeContent): FitState {
  const pressure = estimateResumePressure(content);
  if (pressure <= 2500) {
    return { ...defaultFit, pressure };
  }
  if (pressure <= 3150) {
    return { ...defaultFit, compactLevel: 1, pressure };
  }
  if (pressure <= 3800) {
    return { ...defaultFit, compactLevel: 2, pressure };
  }
  if (pressure <= 4400) {
    return { ...defaultFit, compactLevel: 3, pressure };
  }
  return { ...defaultFit, status: "overflow", compactLevel: 3, pressure };
}

export function formatPeriod(start?: string, end?: string, current?: boolean): string {
  if (current) {
    return start && start !== "Atual" ? `${start} - Atualmente` : "Atualmente";
  }
  if (start && end) return `${start} - ${end}`;
  return start || end || "";
}

export function paletteById(id: PaletteId): Palette {
  return palettes.find((palette) => palette.id === id) ?? palettes[0];
}

export function templateById(id: TemplateId): TemplateMeta {
  return templates.find((template) => template.id === id) ?? templates[0];
}

export async function signInWithEmail(email: string, password: string): Promise<AppUser> {
  try {
    const session = await apiRequest<{ user: AppUser; token: string }>("/auth/signin", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    saveSession(session);
    return session.user;
  } catch (error) {
    if (isApiConnectionError(error)) {
      const user = { id: localUserId(email), email };
      saveLocalSession(user);
      return user;
    }
    throw error;
  }
}

export async function signUpWithEmail(email: string, password: string): Promise<AppUser> {
  try {
    const session = await apiRequest<{ user: AppUser; token: string }>("/auth/signup", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    saveSession(session);
    return session.user;
  } catch (error) {
    if (isApiConnectionError(error)) {
      const user = { id: localUserId(email), email };
      saveLocalSession(user);
      return user;
    }
    throw error;
  }
}

export async function requestPasswordReset(email: string): Promise<void> {
  try {
    await apiRequest("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  } catch (error) {
    if (!isApiConnectionError(error)) throw error;
  }
}

export async function signOutUser(): Promise<void> {
  localStorage.removeItem(sessionKey);
  localStorage.removeItem("ganhaclt:user");
}

export async function getInitialUser(): Promise<AppUser | null> {
  const session = readSession();
  if (session?.token) {
    try {
      const result = await apiRequest<{ user: AppUser }>("/auth/me");
      saveSession({ ...session, user: result.user });
      return result.user;
    } catch {
      localStorage.removeItem(sessionKey);
    }
  }
  const raw = localStorage.getItem("ganhaclt:user");
  return raw ? (JSON.parse(raw) as AppUser) : null;
}

export function watchAuthState(_callback: (user: AppUser | null) => void): () => void {
  void _callback;
  return () => undefined;
}

export type ResumeRepository = {
  list(): Promise<ResumeDocument[]>;
  get(id: string): Promise<ResumeDocument | null>;
  save(resume: ResumeDocument): Promise<ResumeDocument>;
  create(templateId?: TemplateId): Promise<ResumeDocument>;
  duplicate(id: string): Promise<ResumeDocument>;
  remove(id: string): Promise<void>;
};

export function createResumeRepository(userId: string): ResumeRepository {
  return createApiRepository(userId, createLocalRepository(userId));
}

function createApiRepository(userId: string, fallback: ResumeRepository): ResumeRepository {
  return {
    async list() {
      try {
        const result = await apiRequest<{ resumes: ResumeDocument[] }>("/resumes");
        return result.resumes;
      } catch (error) {
        if (isApiConnectionError(error)) return fallback.list();
        throw error;
      }
    },
    async get(id) {
      try {
        const result = await apiRequest<{ resume: ResumeDocument }>(`/resumes/${id}`);
        return result.resume;
      } catch (error) {
        if (isApiConnectionError(error)) return fallback.get(id);
        throw error;
      }
    },
    async save(resume) {
      const next = { ...resume, userId, updatedAt: new Date().toISOString() };
      try {
        const result = await apiRequest<{ resume: ResumeDocument }>(`/resumes/${next.id}`, {
          method: "PUT",
          body: JSON.stringify(next),
        });
        return result.resume;
      } catch (error) {
        if (isApiConnectionError(error)) return fallback.save(next);
        throw error;
      }
    },
    async create(templateId = "sidebar-modern") {
      const resume = createResume(userId, templateId);
      return this.save(resume);
    },
    async duplicate(id) {
      const existing = await this.get(id);
      if (!existing) throw new Error("Currículo não encontrado.");
      const now = new Date().toISOString();
      const copy: ResumeDocument = {
        ...existing,
        id: createId(),
        title: `${existing.title} (cópia)`,
        createdAt: now,
        updatedAt: now,
      };
      return this.save(copy);
    },
    async remove(id) {
      try {
        await apiRequest(`/resumes/${id}`, { method: "DELETE" });
      } catch (error) {
        if (!isApiConnectionError(error)) throw error;
      }
      await fallback.remove(id);
    },
  };
}

function createLocalRepository(userId: string): ResumeRepository {
  const key = `ganhaclt:${userId}:resumes`;

  function read(): ResumeDocument[] {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as ResumeDocument[]) : [];
  }

  function write(resumes: ResumeDocument[]) {
    localStorage.setItem(key, JSON.stringify(resumes));
  }

  return {
    async list() {
      return read().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    },
    async get(id) {
      return read().find((resume) => resume.id === id) ?? null;
    },
    async save(resume) {
      const next = { ...resume, updatedAt: new Date().toISOString() };
      const resumes = read();
      const index = resumes.findIndex((item) => item.id === resume.id);
      if (index >= 0) resumes[index] = next;
      else resumes.push(next);
      write(resumes);
      return next;
    },
    async create(templateId = "sidebar-modern") {
      const resume = createResume(userId, templateId);
      write([resume, ...read()]);
      return resume;
    },
    async duplicate(id) {
      const existing = read().find((resume) => resume.id === id);
      if (!existing) throw new Error("Currículo não encontrado.");
      const now = new Date().toISOString();
      const copy = {
        ...existing,
        id: createId(),
        title: `${existing.title} (cópia)`,
        createdAt: now,
        updatedAt: now,
      };
      write([copy, ...read()]);
      return copy;
    },
    async remove(id) {
      write(read().filter((resume) => resume.id !== id));
    },
  };
}

type Session = {
  user: AppUser;
  token?: string;
};

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const session = readSession();
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");
  if (session?.token) headers.set("Authorization", `Bearer ${session.token}`);

  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let message = "Não foi possível concluir a ação.";
    try {
      const payload = (await response.json()) as { message?: string };
      message = payload.message ?? message;
    } catch {
      // Keep the friendly default message.
    }
    throw new Error(message);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

function readSession(): Session | null {
  const raw = localStorage.getItem(sessionKey);
  return raw ? (JSON.parse(raw) as Session) : null;
}

function saveSession(session: Session) {
  localStorage.setItem(sessionKey, JSON.stringify(session));
  localStorage.setItem("ganhaclt:user", JSON.stringify(session.user));
}

function saveLocalSession(user: AppUser) {
  saveSession({ user });
}

function isApiConnectionError(error: unknown): boolean {
  return error instanceof TypeError;
}

function localUserId(email: string): string {
  return `local-${email.trim().toLowerCase().replace(/[^a-z0-9]/g, "-")}`;
}

function structuredCloneSafe<T>(value: T): T {
  if (typeof structuredClone === "function") return structuredClone(value);
  return JSON.parse(JSON.stringify(value)) as T;
}

function randomHex(length: number): string {
  const chars = "0123456789abcdef";
  let output = "";
  for (let index = 0; index < length; index += 1) {
    output += chars[Math.floor(Math.random() * chars.length)];
  }
  return output;
}
