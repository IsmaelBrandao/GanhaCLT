import {
  BriefcaseBusiness,
  Check,
  ChevronDown,
  ChevronLeft,
  Copy,
  Download,
  GraduationCap,
  Languages,
  LayoutTemplate,
  Link as LinkIcon,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  Palette as PaletteIcon,
  Phone,
  Plus,
  Printer,
  Save,
  Sparkles,
  Trash2,
  User,
  Wand2,
} from "lucide-react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { BrowserRouter, Link, Navigate, Route, Routes, useNavigate, useParams } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { create } from "zustand";
import {
  type AppUser,
  type Basics,
  type Education,
  type Experience,
  type FitState,
  type PaletteId,
  type ResumeContent,
  type ResumeDocument,
  type TechnicalCourse,
  type TemplateId,
  basicsSchema,
  createEmptyEducation,
  createEmptyExperience,
  createResumeRepository,
  estimateFitFromContent,
  formatPeriod,
  getInitialUser,
  normalizeContent,
  paletteById,
  palettes,
  requestPasswordReset,
  resumeContentSchema,
  signInWithEmail,
  signOutUser,
  signUpWithEmail,
  templateById,
  templates,
  watchAuthState,
} from "./domain";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

function clean(value?: string | null): string {
  return (value ?? "").trim();
}

function hasText(value?: string | null): boolean {
  return clean(value).length > 0;
}

function nonEmpty(values: Array<string | undefined | null>): string[] {
  return values.map(clean).filter(Boolean);
}

function formatTechnicalCourse(course: TechnicalCourse): string {
  const details = nonEmpty([
    course.institution,
    course.workload,
    formatPeriod(course.start, course.end),
  ]);
  return [clean(course.name), details.join(" - ")].filter(Boolean).join(" - ");
}

type EditorStore = {
  current: ResumeDocument | null;
  setCurrent: (resume: ResumeDocument | null) => void;
  updateCurrent: (updater: (resume: ResumeDocument) => ResumeDocument) => void;
  updateFit: (fit: FitState) => void;
};

const useEditorStore = create<EditorStore>((set) => ({
  current: null,
  setCurrent: (resume) => set({ current: resume }),
  updateCurrent: (updater) =>
    set((state) => {
      if (!state.current) return state;
      const next = updater(state.current);
      return { current: { ...next, updatedAt: new Date().toISOString() } };
    }),
  updateFit: (fit) =>
    set((state) => {
      if (!state.current) return state;
      if (
        state.current.fit.status === fit.status &&
        state.current.fit.compactLevel === fit.compactLevel &&
        state.current.fit.pressure === fit.pressure
      ) {
        return state;
      }
      return { current: { ...state.current, fit } };
    }),
}));

export default function App() {
  const [user, setUser] = useState<AppUser | null>(null);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    let active = true;
    getInitialUser()
      .then((initialUser) => {
        if (active) setUser(initialUser);
      })
      .finally(() => {
        if (active) setBooting(false);
      });
    const unwatch = watchAuthState(setUser);
    return () => {
      active = false;
      unwatch();
    };
  }, []);

  if (booting) {
    return <FullScreenLoader label="Carregando gerador" />;
  }

  if (!user) {
    return <AuthScreen onAuthenticated={setUser} />;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard user={user} onSignOut={() => setUser(null)} />} />
        <Route path="/editor/:id" element={<EditorPage user={user} onSignOut={() => setUser(null)} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

function AuthScreen({ onAuthenticated }: { onAuthenticated: (user: AppUser) => void }) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setBusy(true);
    try {
      const user =
        mode === "signin" ? await signInWithEmail(email, password) : await signUpWithEmail(email, password);
      onAuthenticated(user);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível autenticar.");
    } finally {
      setBusy(false);
    }
  }

  async function resetPassword() {
    if (!email) {
      setMessage("Informe o email antes de pedir recuperação.");
      return;
    }
    setBusy(true);
    try {
      await requestPasswordReset(email);
      setMessage("Se esse email estiver cadastrado, enviaremos as instruções de recuperação.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível enviar recuperação.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-panel">
        <div className="brand-mark">
          <Sparkles aria-hidden />
        </div>
        <h1>GanhaCLT</h1>
        <p>Crie um currículo bonito, organizado e pronto para baixar em PDF.</p>
        <form onSubmit={submit} className="auth-form">
          <Segmented
            value={mode}
            onChange={(value) => setMode(value as "signin" | "signup")}
            options={[
              { value: "signin", label: "Entrar" },
              { value: "signup", label: "Cadastrar" },
            ]}
          />
          <TextInput label="Email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
          <TextInput
            label="Senha"
            type="password"
            value={password}
            minLength={6}
            onChange={(event) => setPassword(event.target.value)}
          />
          {message ? <p className="form-message">{message}</p> : null}
          <Button type="submit" disabled={busy || !email || password.length < 6}>
            {busy ? <Loader2 className="spin" aria-hidden /> : <User aria-hidden />}
            {mode === "signin" ? "Entrar" : "Criar conta"}
          </Button>
          <button className="link-button" type="button" onClick={resetPassword} disabled={busy}>
            Esqueci minha senha
          </button>
        </form>
        <p className="auth-note">Seus currículos ficam salvos na sua conta para editar quando quiser.</p>
      </section>
    </main>
  );
}

function Dashboard({ user, onSignOut }: { user: AppUser; onSignOut: () => void }) {
  const repo = useMemo(() => createResumeRepository(user.id), [user.id]);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["resumes", user.id],
    queryFn: () => repo.list(),
  });
  const createMutation = useMutation({
    mutationFn: (templateId?: TemplateId) => repo.create(templateId),
    onSuccess: (resume) => {
      queryClient.invalidateQueries({ queryKey: ["resumes", user.id] });
      navigate(`/editor/${resume.id}`);
    },
  });
  const duplicateMutation = useMutation({
    mutationFn: (id: string) => repo.duplicate(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["resumes", user.id] }),
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => repo.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["resumes", user.id] }),
  });

  return (
    <main className="app-shell">
      <TopBar user={user} onSignOut={onSignOut} />
      <section className="dashboard-hero">
        <div>
          <p className="eyebrow">Currículos editáveis</p>
          <h1>Meus currículos</h1>
          <p>Crie, edite, duplique e exporte currículos em uma folha A4.</p>
        </div>
        <Button onClick={() => createMutation.mutate("sidebar-modern")} disabled={createMutation.isPending}>
          {createMutation.isPending ? <Loader2 className="spin" aria-hidden /> : <Plus aria-hidden />}
          Novo currículo
        </Button>
      </section>

      <section className="template-start-grid">
        {templates.map((template) => (
          <button
            key={template.id}
            className="template-start-card"
            type="button"
            onClick={() => createMutation.mutate(template.id)}
          >
            <LayoutTemplate aria-hidden />
            <strong>{template.name}</strong>
            <span>{template.description}</span>
          </button>
        ))}
      </section>

      {query.isLoading ? (
        <FullScreenLoader label="Buscando currículos" compact />
      ) : query.data?.length ? (
        <section className="resume-grid">
          {query.data.map((resume) => (
            <article key={resume.id} className="resume-card">
              <div>
                <p className="eyebrow">{templateById(resume.templateId).name}</p>
                <h2>{resume.title}</h2>
                <p>{resume.content.basics.fullName || "Sem nome informado"}</p>
                <span>
                  Atualizado em {new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(new Date(resume.updatedAt))}
                </span>
              </div>
              <div className="card-actions">
                <Button variant="secondary" onClick={() => navigate(`/editor/${resume.id}`)}>
                  Editar
                </Button>
                <IconButton label="Duplicar" onClick={() => duplicateMutation.mutate(resume.id)}>
                  <Copy aria-hidden />
                </IconButton>
                <IconButton
                  label="Excluir"
                  onClick={() => {
                    if (window.confirm("Excluir este currículo?")) deleteMutation.mutate(resume.id);
                  }}
                >
                  <Trash2 aria-hidden />
                </IconButton>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <section className="empty-state">
          <Wand2 aria-hidden />
          <h2>Nenhum currículo ainda</h2>
          <p>Comece pelo modelo inspirado no PDF enviado ou escolha outro template acima.</p>
        </section>
      )}
    </main>
  );
}

function EditorPage({ user, onSignOut }: { user: AppUser; onSignOut: () => void }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const repo = useMemo(() => createResumeRepository(user.id), [user.id]);
  const current = useEditorStore((state) => state.current);
  const setCurrent = useEditorStore((state) => state.setCurrent);
  const updateCurrent = useEditorStore((state) => state.updateCurrent);
  const updateFit = useEditorStore((state) => state.updateFit);
  const [mobileTab, setMobileTab] = useState<"edit" | "preview">("edit");
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const savedSnapshot = useRef("");

  const query = useQuery({
    queryKey: ["resume", user.id, id],
    queryFn: () => repo.get(id!),
    enabled: Boolean(id),
  });

  useEffect(() => {
    if (query.data) {
      const normalized = { ...query.data, content: normalizeContent(query.data.content) };
      setCurrent(normalized);
      savedSnapshot.current = JSON.stringify(normalized);
      setSaveStatus("saved");
    }
    return () => setCurrent(null);
  }, [query.data, setCurrent]);

  useEffect(() => {
    if (!current) return;
    const snapshot = JSON.stringify(current);
    if (snapshot === savedSnapshot.current) return;

    const timeout = window.setTimeout(async () => {
      setSaveStatus("saving");
      try {
        const parsed = resumeContentSchema.parse(normalizeContent(current.content));
        const saved = await repo.save({ ...current, content: parsed });
        savedSnapshot.current = JSON.stringify(saved);
        setSaveStatus("saved");
        queryClient.invalidateQueries({ queryKey: ["resumes", user.id] });
      } catch (error) {
        console.error(error);
        setSaveStatus("error");
      }
    }, 700);

    return () => window.clearTimeout(timeout);
  }, [current, queryClient, repo, user.id]);

  if (query.isLoading) return <FullScreenLoader label="Abrindo currículo" />;
  if (!current) {
    return (
      <main className="app-shell">
        <TopBar user={user} onSignOut={onSignOut} />
        <section className="empty-state">
          <h1>Currículo não encontrado</h1>
          <Button onClick={() => navigate("/")}>Voltar</Button>
        </section>
      </main>
    );
  }

  const canPrint = current.fit.status === "fits";

  return (
    <main className="editor-shell">
      <header className="editor-topbar no-print">
        <Link to="/" className="back-link">
          <ChevronLeft aria-hidden />
          Voltar
        </Link>
        <input
          className="title-input"
          value={current.title}
          onChange={(event) => updateCurrent((resume) => ({ ...resume, title: event.target.value }))}
          aria-label="Título do currículo"
        />
        <div className="topbar-actions">
          <SaveStatus status={saveStatus} />
          <Button variant="secondary" disabled={!canPrint} onClick={() => window.print()}>
            <Printer aria-hidden />
            Imprimir
          </Button>
          <Button disabled={!canPrint} onClick={() => window.print()}>
            <Download aria-hidden />
            PDF
          </Button>
          <IconButton
            label="Sair"
            onClick={async () => {
              await signOutUser();
              onSignOut();
            }}
          >
            <LogOut aria-hidden />
          </IconButton>
        </div>
      </header>

      <div className="mobile-tabs no-print">
        <Segmented
          value={mobileTab}
          onChange={(value) => setMobileTab(value as "edit" | "preview")}
          options={[
            { value: "edit", label: "Editar" },
            { value: "preview", label: "Preview" },
          ]}
        />
      </div>

      <section className="editor-layout">
        <aside className={cn("editor-panel no-print", mobileTab !== "edit" && "mobile-hidden")}>
          <TemplateControls resume={current} updateCurrent={updateCurrent} />
          <FitStatus fit={current.fit} />
          <EditorForm resume={current} updateCurrent={updateCurrent} />
        </aside>
        <section className={cn("preview-panel", mobileTab !== "preview" && "mobile-hidden")}>
          <ResumePreview resume={current} onFitChange={updateFit} />
        </section>
      </section>
    </main>
  );
}

function EditorForm({
  resume,
  updateCurrent,
}: {
  resume: ResumeDocument;
  updateCurrent: (updater: (resume: ResumeDocument) => ResumeDocument) => void;
}) {
  const patchContent = (patch: Partial<ResumeContent>) => {
    updateCurrent((current) => ({
      ...current,
      content: { ...current.content, ...patch },
      fit: estimateFitFromContent({ ...current.content, ...patch }),
    }));
  };

  return (
    <div className="form-stack">
      <BasicsEditor basics={resume.content.basics} patchContent={patchContent} />
      <Panel title="Objetivo" icon={<Sparkles aria-hidden />}>
        <Textarea
          label="Objetivo profissional"
          value={resume.content.objective ?? ""}
          rows={3}
          onChange={(event) => patchContent({ objective: event.target.value })}
        />
      </Panel>
      <Panel title="Resumo" icon={<Sparkles aria-hidden />}>
        <Textarea
          label="Resumo profissional"
          value={resume.content.summary ?? ""}
          rows={5}
          onChange={(event) => patchContent({ summary: event.target.value })}
        />
      </Panel>
      <Panel title="Detalhes pessoais" icon={<User aria-hidden />}>
        <Textarea
          label="Um detalhe por linha"
          value={(resume.content.personalDetails ?? []).join("\n")}
          rows={4}
          onChange={(event) => patchContent({ personalDetails: event.target.value.split("\n") })}
        />
      </Panel>
      <Panel title="Documentos" icon={<Check aria-hidden />}>
        <Textarea
          label="Um documento por linha"
          value={(resume.content.documents ?? []).join("\n")}
          rows={4}
          onChange={(event) => patchContent({ documents: event.target.value.split("\n") })}
        />
      </Panel>
      <Panel title="Experiencia" icon={<BriefcaseBusiness aria-hidden />}>
        <ListToolbar
          label="Experiencias"
          onAdd={() => patchContent({ experiences: [...resume.content.experiences, createEmptyExperience()] })}
        />
        {resume.content.experiences.map((experience, index) => (
          <ExperienceEditor
            key={index}
            experience={experience}
            onChange={(next) => {
              const experiences = [...resume.content.experiences];
              experiences[index] = next;
              patchContent({ experiences });
            }}
            onRemove={() =>
              patchContent({ experiences: resume.content.experiences.filter((_, itemIndex) => itemIndex !== index) })
            }
          />
        ))}
      </Panel>
      <Panel title="Formação" icon={<GraduationCap aria-hidden />}>
        <ListToolbar
          label="Formacoes"
          onAdd={() => patchContent({ education: [...resume.content.education, createEmptyEducation()] })}
        />
        {resume.content.education.map((education, index) => (
          <EducationEditor
            key={index}
            education={education}
            onChange={(next) => {
              const items = [...resume.content.education];
              items[index] = next;
              patchContent({ education: items });
            }}
            onRemove={() =>
              patchContent({ education: resume.content.education.filter((_, itemIndex) => itemIndex !== index) })
            }
          />
        ))}
      </Panel>
      <Panel title="Formação técnica" icon={<GraduationCap aria-hidden />}>
        <Textarea
          label="Uma formação técnica por linha"
          value={(resume.content.technicalCourses ?? []).map(formatTechnicalCourse).join("\n")}
          rows={4}
          onChange={(event) =>
            patchContent({
              technicalCourses: event.target.value
                .split("\n")
                .filter(Boolean)
                .map((name) => ({ name })),
            })
          }
        />
      </Panel>
      <Panel title="Habilidades" icon={<Check aria-hidden />}>
        <Textarea
          label="Uma habilidade por linha"
          value={(resume.content.skills ?? []).join("\n")}
          rows={5}
          onChange={(event) => patchContent({ skills: event.target.value.split("\n") })}
        />
      </Panel>
      <Panel title="Idiomas" icon={<Languages aria-hidden />}>
        <Textarea
          label="Formato: idioma - nível"
          value={(resume.content.languages ?? []).map((item) => `${item.name} - ${item.level}`).join("\n")}
          rows={4}
          onChange={(event) =>
            patchContent({
              languages: event.target.value
                .split("\n")
                .filter(Boolean)
                .map((line) => {
                  const [name, ...level] = line.split("-");
                  return { name: name.trim(), level: level.join("-").trim() };
                }),
            })
          }
        />
      </Panel>
      <Panel title="Certificacoes" icon={<Check aria-hidden />}>
        <Textarea
          label="Uma certificacao por linha"
          value={(resume.content.certifications ?? []).map((item) => item.name).join("\n")}
          rows={4}
          onChange={(event) =>
            patchContent({
              certifications: event.target.value
                .split("\n")
                .filter(Boolean)
                .map((name) => ({ name })),
            })
          }
        />
      </Panel>
      <Panel title="Projetos" icon={<Wand2 aria-hidden />}>
        <Textarea
          label="Um projeto por linha"
          value={(resume.content.projects ?? []).map((item) => item.name).join("\n")}
          rows={4}
          onChange={(event) =>
            patchContent({
              projects: event.target.value
                .split("\n")
                .filter(Boolean)
                .map((name) => ({ name, bullets: [] })),
            })
          }
        />
      </Panel>
    </div>
  );
}

function BasicsEditor({
  basics,
  patchContent,
}: {
  basics: Basics;
  patchContent: (patch: Partial<ResumeContent>) => void;
}) {
  const {
    register,
    formState: { errors },
  } = useForm<Basics>({
    resolver: zodResolver(basicsSchema),
    values: basics,
    mode: "onChange",
  });

  const bind = (field: keyof Basics) =>
    register(field, {
      onChange: (event) => patchContent({ basics: { ...basics, [field]: event.target.value } }),
    });

  return (
    <Panel title="Dados pessoais" icon={<User aria-hidden />}>
      <TextInput label="Nome completo" {...bind("fullName")} error={errors.fullName?.message} />
      <TextInput label="Título profissional" {...bind("headline")} />
      <TextInput label="URL da foto" {...bind("photoUrl")} />
      <div className="form-grid">
        <TextInput label="Email" {...bind("email")} error={errors.email?.message} />
        <TextInput label="Telefone" {...bind("phone")} />
      </div>
      <TextInput label="Endereço" {...bind("address")} />
      <TextInput label="Cidade" {...bind("city")} />
      <div className="form-grid">
        <TextInput label="CEP" {...bind("postalCode")} />
        <TextInput label="LinkedIn" {...bind("linkedin")} />
        <TextInput label="Portfolio" {...bind("portfolio")} />
      </div>
    </Panel>
  );
}

function ExperienceEditor({
  experience,
  onChange,
  onRemove,
}: {
  experience: Experience;
  onChange: (experience: Experience) => void;
  onRemove: () => void;
}) {
  return (
    <div className="nested-card">
      <div className="form-grid">
        <TextInput label="Cargo" value={experience.role} onChange={(event) => onChange({ ...experience, role: event.target.value })} />
        <TextInput
          label="Empresa"
          value={experience.company}
          onChange={(event) => onChange({ ...experience, company: event.target.value })}
        />
      </div>
      <div className="form-grid three">
        <TextInput label="Inicio" value={experience.start} onChange={(event) => onChange({ ...experience, start: event.target.value })} />
        <TextInput label="Fim" value={experience.end ?? ""} onChange={(event) => onChange({ ...experience, end: event.target.value })} />
        <label className="checkbox-line">
          <input
            type="checkbox"
            checked={Boolean(experience.current)}
            onChange={(event) => onChange({ ...experience, current: event.target.checked })}
          />
          Atual
        </label>
      </div>
      <Textarea
        label="Atividades e resultados, um por linha"
        value={(experience.bullets ?? []).join("\n")}
        rows={4}
        onChange={(event) => onChange({ ...experience, bullets: event.target.value.split("\n") })}
      />
      <Button variant="ghost" type="button" onClick={onRemove}>
        <Trash2 aria-hidden />
        Remover experiencia
      </Button>
    </div>
  );
}

function EducationEditor({
  education,
  onChange,
  onRemove,
}: {
  education: Education;
  onChange: (education: Education) => void;
  onRemove: () => void;
}) {
  return (
    <div className="nested-card">
      <TextInput label="Curso" value={education.course} onChange={(event) => onChange({ ...education, course: event.target.value })} />
      <TextInput
        label="Instituicao"
        value={education.institution}
        onChange={(event) => onChange({ ...education, institution: event.target.value })}
      />
      <div className="form-grid">
        <TextInput label="Inicio" value={education.start ?? ""} onChange={(event) => onChange({ ...education, start: event.target.value })} />
        <TextInput label="Fim" value={education.end ?? ""} onChange={(event) => onChange({ ...education, end: event.target.value })} />
      </div>
      <Button variant="ghost" type="button" onClick={onRemove}>
        <Trash2 aria-hidden />
        Remover formação
      </Button>
    </div>
  );
}

function TemplateControls({
  resume,
  updateCurrent,
}: {
  resume: ResumeDocument;
  updateCurrent: (updater: (resume: ResumeDocument) => ResumeDocument) => void;
}) {
  return (
    <Panel title="Template e cor" icon={<PaletteIcon aria-hidden />}>
      <Select
        label="Template"
        value={resume.templateId}
        onChange={(event) =>
          updateCurrent((current) => ({
            ...current,
            templateId: event.target.value as TemplateId,
          }))
        }
      >
        {templates.map((template) => (
          <option key={template.id} value={template.id}>
            {template.name}
          </option>
        ))}
      </Select>
      <Select
        label="Paleta"
        value={resume.paletteId}
        onChange={(event) =>
          updateCurrent((current) => ({
            ...current,
            paletteId: event.target.value as PaletteId,
          }))
        }
      >
        {palettes.map((palette) => (
          <option key={palette.id} value={palette.id}>
            {palette.name}
          </option>
        ))}
      </Select>
      <div className="palette-swatches" aria-label="Paletas prontas">
        {palettes.map((palette) => (
          <button
            key={palette.id}
            type="button"
            className={cn("swatch", resume.paletteId === palette.id && "active")}
            style={{ background: palette.primary }}
            title={palette.name}
            onClick={() =>
              updateCurrent((current) => ({
                ...current,
                paletteId: palette.id,
              }))
            }
          />
        ))}
      </div>
    </Panel>
  );
}

function ResumePreview({
  resume,
  onFitChange,
}: {
  resume: ResumeDocument;
  onFitChange: (fit: FitState) => void;
}) {
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const [compactLevel, setCompactLevel] = useState<0 | 1 | 2 | 3>(resume.fit.compactLevel);
  const palette = paletteById(resume.paletteId);
  const renderKey = JSON.stringify({
    content: resume.content,
    templateId: resume.templateId,
    paletteId: resume.paletteId,
  });

  useEffect(() => {
    setCompactLevel(0);
  }, [renderKey]);

  useLayoutEffect(() => {
    const frame = requestAnimationFrame(() => {
      const sheet = sheetRef.current;
      if (!sheet) return;
      const isOverflowing = sheet.scrollHeight > sheet.clientHeight + 2 || sheet.scrollWidth > sheet.clientWidth + 2;
      if (isOverflowing && compactLevel < 3) {
        setCompactLevel((level) => (level + 1) as 0 | 1 | 2 | 3);
        return;
      }
      const estimated = estimateFitFromContent(resume.content);
      onFitChange({
        ...estimated,
        compactLevel,
        status: isOverflowing ? "overflow" : estimated.status,
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [compactLevel, onFitChange, renderKey, resume.content]);

  const style = {
    "--resume-primary": palette.primary,
    "--resume-primary-text": palette.primaryText,
    "--resume-accent": palette.accent,
    "--resume-text": palette.text,
    "--resume-muted": palette.muted,
    "--resume-surface": palette.surface,
  } as React.CSSProperties;

  return (
    <div className="sheet-stage">
      <div
        ref={sheetRef}
        className="resume-sheet"
        style={style}
        data-template={resume.templateId}
        data-compact={compactLevel}
      >
        {resume.templateId === "sidebar-modern" ? (
          <SidebarTemplate resume={resume} />
        ) : resume.templateId === "aviation-complete" ? (
          <AviationTemplate resume={resume} />
        ) : (
          <LinearTemplate resume={resume} />
        )}
      </div>
    </div>
  );
}

function SidebarTemplate({ resume }: { resume: ResumeDocument }) {
  const { basics } = resume.content;
  const location = nonEmpty([basics.city, basics.address, basics.postalCode]).join(" - ");
  const hasContacts = nonEmpty([basics.email, basics.phone, location, basics.linkedin, basics.portfolio]).length > 0;
  const skills = (resume.content.skills ?? []).filter(hasText);
  const languages = (resume.content.languages ?? []).filter((language) => hasText(language.name) || hasText(language.level));
  const details = (resume.content.personalDetails ?? []).filter(hasText);
  return (
    <article className="template-sidebar">
      <aside className="resume-sidebar">
        {hasText(basics.headline) ? (
          <SidebarBlock title="Perfil">
            <ContactLine icon={<BriefcaseBusiness aria-hidden />} text={basics.headline} />
          </SidebarBlock>
        ) : null}
        {hasContacts ? (
          <SidebarBlock title="Contatos">
            <ContactLine icon={<Mail aria-hidden />} text={basics.email} />
            <ContactLine icon={<Phone aria-hidden />} text={basics.phone} />
            <ContactLine icon={<MapPin aria-hidden />} text={location} />
            <ContactLine icon={<LinkIcon aria-hidden />} text={basics.linkedin || basics.portfolio} />
          </SidebarBlock>
        ) : null}
        {details.length ? (
          <SidebarBlock title="Detalhes">
            {details.map((detail) => (
              <p key={detail}>{detail}</p>
            ))}
          </SidebarBlock>
        ) : null}
        {skills.length ? (
          <SidebarBlock title="Habilidades">
            <div className="skill-pills">
              {skills.map((skill) => (
                <span key={skill}>{skill}</span>
              ))}
            </div>
          </SidebarBlock>
        ) : null}
        {languages.length ? (
          <SidebarBlock title="Idiomas">
            {languages.map((language) => (
              <p key={`${language.name}-${language.level}`}>
                <strong>{language.name}</strong>
                <span>{language.level}</span>
              </p>
            ))}
          </SidebarBlock>
        ) : null}
      </aside>
      <section className="resume-main">
        <ResumeHeading basics={basics} centered={false} showHeadline={false} showContacts={false} singleLine />
        {hasText(resume.content.objective) ? (
          <ResumeSection icon={<Sparkles aria-hidden />} title="Objetivo">
            <p>{resume.content.objective}</p>
          </ResumeSection>
        ) : null}
        {hasText(resume.content.summary) ? (
          <ResumeSection icon={<User aria-hidden />} title="Resumo">
            <p>{resume.content.summary}</p>
          </ResumeSection>
        ) : null}
        <ExperienceSection experiences={resume.content.experiences} />
        <EducationSection education={resume.content.education} />
        <TechnicalCourseSection courses={resume.content.technicalCourses} />
        <ProjectSection resume={resume} />
      </section>
    </article>
  );
}

function LinearTemplate({ resume }: { resume: ResumeDocument }) {
  const isAts = resume.templateId === "ats-classic";
  return (
    <article className={cn("template-linear", `template-${resume.templateId}`)}>
      <ResumeHeading basics={resume.content.basics} centered={resume.templateId === "ats-classic"} />
      {hasText(resume.content.objective) ? (
        <ResumeSection icon={!isAts ? <Sparkles aria-hidden /> : null} title="Objetivo">
          <p>{resume.content.objective}</p>
        </ResumeSection>
      ) : null}
      {hasText(resume.content.summary) ? (
        <ResumeSection icon={!isAts ? <User aria-hidden /> : null} title="Resumo">
          <p>{resume.content.summary}</p>
        </ResumeSection>
      ) : null}
      {resume.templateId === "first-job" ? (
        <>
          <EducationSection education={resume.content.education} compact />
          <TechnicalCourseSection courses={resume.content.technicalCourses} compact />
          <SkillsSection skills={resume.content.skills} />
          <ExperienceSection experiences={resume.content.experiences} compact />
        </>
      ) : resume.templateId === "tech-projects" ? (
        <>
          <SkillsSection skills={resume.content.skills} />
          <ProjectSection resume={resume} />
          <ExperienceSection experiences={resume.content.experiences} compact />
          <EducationSection education={resume.content.education} compact />
          <TechnicalCourseSection courses={resume.content.technicalCourses} compact />
        </>
      ) : (
        <>
          <ExperienceSection experiences={resume.content.experiences} compact={resume.templateId === "compact-clt"} />
          <EducationSection education={resume.content.education} compact={resume.templateId !== "executive"} />
          <TechnicalCourseSection courses={resume.content.technicalCourses} compact={resume.templateId !== "executive"} />
          <SkillsSection skills={resume.content.skills} />
        </>
      )}
      <LanguageAndCertifications resume={resume} />
    </article>
  );
}

function AviationTemplate({ resume }: { resume: ResumeDocument }) {
  const { basics } = resume.content;
  const contacts = [
    { icon: <MapPin aria-hidden />, label: nonEmpty([basics.address, basics.postalCode, basics.city]).join(" - ") },
    { icon: <Phone aria-hidden />, label: basics.phone },
    { icon: <Mail aria-hidden />, label: basics.email ? `Email: ${basics.email}` : "" },
    { icon: <LinkIcon aria-hidden />, label: basics.linkedin || basics.portfolio },
  ].filter((item) => hasText(item.label));
  const personalDetails = (resume.content.personalDetails ?? []).filter(hasText);
  const documents = (resume.content.documents ?? []).filter(hasText);

  return (
    <article className="template-aviation">
      <header className={cn("aviation-header", !hasText(basics.photoUrl) && "without-photo")}>
        <div>
          {hasText(basics.fullName) ? <h1>{basics.fullName}</h1> : null}
          {hasText(basics.headline) ? <p className="aviation-headline">{basics.headline}</p> : null}
          {contacts.length ? (
            <AviationSection title="Contato">
              <div className="aviation-contact-list">
                {contacts.map((item) => (
                  <p key={item.label}>
                    {item.icon}
                    <span>{item.label}</span>
                  </p>
                ))}
              </div>
            </AviationSection>
          ) : null}
          {personalDetails.length ? <AviationLines title="Detalhes pessoais" lines={personalDetails} /> : null}
          {documents.length ? <AviationLines title="Documentos" lines={documents} /> : null}
        </div>
        {hasText(basics.photoUrl) ? (
          <figure className="aviation-photo">
            <img src={basics.photoUrl} alt="" />
          </figure>
        ) : null}
      </header>

      <div className="aviation-divider" />

      {hasText(resume.content.objective) ? (
        <p className="aviation-objective">
          <strong>Objetivo:</strong> {resume.content.objective}
        </p>
      ) : null}
      {hasText(resume.content.summary) ? (
        <AviationSection title="Resumo das qualificacoes">
          <p>{resume.content.summary}</p>
        </AviationSection>
      ) : null}
      <AviationEducation title="Formação acadêmica" education={resume.content.education} />
      <AviationTechnicalCourses courses={resume.content.technicalCourses} />
      <AviationExperience experiences={resume.content.experiences} />
      <AviationLanguages languages={resume.content.languages} />
      <AviationLines title="Habilidades" lines={(resume.content.skills ?? []).filter(hasText)} />
      <AviationLines
        title="Certificacoes"
        lines={(resume.content.certifications ?? []).map((item) => item.name).filter(hasText)}
      />
    </article>
  );
}

function AviationSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="aviation-section">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

function AviationLines({ title, lines }: { title: string; lines: string[] }) {
  if (!lines.length) return null;
  return (
    <AviationSection title={title}>
      <ul>
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </AviationSection>
  );
}

function AviationEducation({ title, education }: { title: string; education?: Education[] }) {
  const items = (education ?? []).filter((item) =>
    nonEmpty([item.course, item.institution, item.start, item.end]).length > 0,
  );
  if (!items.length) return null;
  return (
    <AviationSection title={title}>
      <ul>
        {items.map((item, index) => (
          <li key={`${item.course}-${index}`}>
            <strong>{item.course}</strong>
            {nonEmpty([item.institution, formatPeriod(item.start, item.end)]).length
              ? ` - ${nonEmpty([item.institution, formatPeriod(item.start, item.end)]).join(" - ")}`
              : ""}
          </li>
        ))}
      </ul>
    </AviationSection>
  );
}

function AviationTechnicalCourses({ courses }: { courses?: TechnicalCourse[] }) {
  const lines = (courses ?? []).map(formatTechnicalCourse).filter(hasText);
  return <AviationLines title="Formação técnica" lines={lines} />;
}

function AviationExperience({ experiences }: { experiences?: Experience[] }) {
  const items = (experiences ?? []).filter(
    (item) => nonEmpty([item.role, item.company, item.start, item.end, ...(item.bullets ?? [])]).length > 0,
  );
  if (!items.length) return null;
  return (
    <AviationSection title="Experiencia profissional">
      <ul>
        {items.map((item, index) => (
          <li key={`${item.role}-${item.company}-${index}`}>
            <strong>{formatPeriod(item.start, item.end, item.current)}</strong>
            {nonEmpty([item.role, item.company]).length ? ` - ${nonEmpty([item.role, item.company]).join(" - ")}` : ""}
            {(item.bullets ?? []).filter(hasText).length ? ` - ${(item.bullets ?? []).filter(hasText).join("; ")}` : ""}
          </li>
        ))}
      </ul>
    </AviationSection>
  );
}

function AviationLanguages({ languages }: { languages?: Array<{ name: string; level: string }> }) {
  const lines = (languages ?? [])
    .map((item) => nonEmpty([item.name, item.level]).join(" Nível: "))
    .filter(hasText);
  return <AviationLines title="Idiomas" lines={lines} />;
}

function ResumeHeading({
  basics,
  centered,
  showHeadline = true,
  showContacts = true,
  singleLine,
}: {
  basics: Basics;
  centered?: boolean;
  showHeadline?: boolean;
  showContacts?: boolean;
  singleLine?: boolean;
}) {
  const contacts = [
    basics.email,
    basics.phone,
    basics.address,
    basics.postalCode,
    basics.city,
    basics.linkedin,
    basics.portfolio,
  ].filter(hasText);
  return (
    <header className={cn("resume-heading", centered && "centered", singleLine && "single-line")}>
      {hasText(basics.fullName) ? <h1>{basics.fullName}</h1> : null}
      {showHeadline && basics.headline ? <p className="headline">{basics.headline}</p> : null}
      {showContacts && contacts.length ? <p className="contact-row">{contacts.join(" | ")}</p> : null}
    </header>
  );
}

function ExperienceSection({ experiences, compact }: { experiences?: Experience[]; compact?: boolean }) {
  const items = (experiences ?? []).filter(
    (experience) =>
      nonEmpty([
        experience.company,
        experience.role,
        experience.location,
        experience.start,
        experience.end,
        ...(experience.bullets ?? []),
      ])
        .length > 0,
  );
  if (!items.length) return null;
  return (
    <ResumeSection icon={<BriefcaseBusiness aria-hidden />} title="Experiencia">
      <div className="resume-items">
        {items.map((experience, index) => {
          const title = clean(experience.role) || clean(experience.company);
          const subtitle = clean(experience.role) && clean(experience.company) ? experience.company : experience.location;
          const bullets = (experience.bullets ?? []).filter(hasText);
          return (
          <div className="resume-item" key={`${experience.company}-${experience.role}-${index}`}>
            <div className="item-title-row">
              {title ? <h3>{title}</h3> : null}
              {hasText(formatPeriod(experience.start, experience.end, experience.current)) ? (
                <span>{formatPeriod(experience.start, experience.end, experience.current)}</span>
              ) : null}
            </div>
            {hasText(subtitle) ? <p className="item-subtitle">{subtitle}</p> : null}
            {compact ? (
              bullets.length ? <p>{bullets.join("; ")}</p> : null
            ) : (
              bullets.length ? (
                <ul>
                  {bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              ) : null
            )}
          </div>
          );
        })}
      </div>
    </ResumeSection>
  );
}

function EducationSection({ education, compact }: { education?: Education[]; compact?: boolean }) {
  const items = (education ?? []).filter((item) => nonEmpty([item.course, item.institution, item.start, item.end]).length > 0);
  if (!items.length) return null;
  return (
    <ResumeSection icon={<GraduationCap aria-hidden />} title="Formação">
      <div className="resume-items">
        {items.map((item, index) => (
          <div className="resume-item" key={`${item.course}-${index}`}>
            <div className="item-title-row">
              {hasText(item.course) ? <h3>{item.course}</h3> : null}
              {hasText(formatPeriod(item.start, item.end)) ? <span>{formatPeriod(item.start, item.end)}</span> : null}
            </div>
            {hasText(item.institution) ? <p className={compact ? "" : "item-subtitle"}>{item.institution}</p> : null}
          </div>
        ))}
      </div>
    </ResumeSection>
  );
}

function TechnicalCourseSection({ courses, compact }: { courses?: TechnicalCourse[]; compact?: boolean }) {
  const items = (courses ?? []).map(formatTechnicalCourse).filter(hasText);
  if (!items.length) return null;
  return (
    <ResumeSection icon={<GraduationCap aria-hidden />} title="Formação técnica">
      {compact ? (
        <p>{items.join(" | ")}</p>
      ) : (
        <ul>
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
    </ResumeSection>
  );
}

function SkillsSection({ skills }: { skills?: string[] }) {
  const items = (skills ?? []).filter(hasText);
  if (!items.length) return null;
  return (
    <ResumeSection icon={<Check aria-hidden />} title="Habilidades">
      <p>{items.join(" | ")}</p>
    </ResumeSection>
  );
}

function ProjectSection({ resume }: { resume: ResumeDocument }) {
  const projects = (resume.content.projects ?? []).filter(
    (project) => nonEmpty([project.name, project.description, ...(project.bullets ?? [])]).length > 0,
  );
  if (!projects.length) return null;
  return (
    <ResumeSection icon={<Wand2 aria-hidden />} title="Projetos">
      {projects.map((project) => (
        <div className="resume-item" key={project.name}>
          {hasText(project.name) ? <h3>{project.name}</h3> : null}
          {project.description ? <p>{project.description}</p> : null}
          {(project.bullets ?? []).filter(hasText).length ? (
            <ul>
              {(project.bullets ?? []).filter(hasText).map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ))}
    </ResumeSection>
  );
}

function LanguageAndCertifications({ resume }: { resume: ResumeDocument }) {
  const languages = (resume.content.languages ?? []).filter((item) => hasText(item.name) || hasText(item.level));
  const certifications = (resume.content.certifications ?? []).filter((item) => hasText(item.name));
  if (!languages.length && !certifications.length) return null;
  return (
    <ResumeSection icon={<Languages aria-hidden />} title="Idiomas e certificacoes">
      {languages.length ? (
        <p>{languages.map((item) => nonEmpty([item.name, item.level]).join(": ")).join(" | ")}</p>
      ) : null}
      {certifications.length ? (
        <p>{certifications.map((item) => item.name).join(" | ")}</p>
      ) : null}
    </ResumeSection>
  );
}

function ResumeSection({
  title,
  icon,
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="resume-section">
      <h2>
        {icon}
        <span>{title}</span>
      </h2>
      {children}
    </section>
  );
}

function SidebarBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="sidebar-block">
      <h2>{title}</h2>
      <div>{children}</div>
    </section>
  );
}

function ContactLine({ icon, text, muted }: { icon: React.ReactNode; text?: string; muted?: boolean }) {
  if (!text && !muted) return null;
  return (
    <p className={cn("contact-line", muted && "muted")}>
      {icon}
      <span>{text}</span>
    </p>
  );
}

function FitStatus({ fit }: { fit: FitState }) {
  const label =
    fit.status === "fits"
      ? fit.compactLevel === 0
        ? "Cabe no A4"
        : `Cabe no A4 com ajuste nível ${fit.compactLevel}`
      : "Conteúdo excede uma folha A4";
  return (
    <div className={cn("fit-status", fit.status === "overflow" && "danger")}>
      <div>
        <strong>{label}</strong>
        <span>
          Pressão estimada: {fit.pressure}. O PDF só deve ser exportado quando o status estiver cabendo.
        </span>
      </div>
    </div>
  );
}

function SaveStatus({ status }: { status: "idle" | "saving" | "saved" | "error" }) {
  const map = {
    idle: ["Pronto", Check],
    saving: ["Salvando", Loader2],
    saved: ["Salvo", Check],
    error: ["Erro ao salvar", Save],
  } as const;
  const [label, Icon] = map[status];
  return (
    <span className={cn("save-status", status === "error" && "error")}>
      <Icon className={status === "saving" ? "spin" : undefined} aria-hidden />
      {label}
    </span>
  );
}

function TopBar({ user, onSignOut }: { user: AppUser; onSignOut: () => void }) {
  return (
    <header className="topbar">
      <Link to="/" className="brand">
        <Sparkles aria-hidden />
        GanhaCLT
      </Link>
      <div className="topbar-actions">
        <span className="user-pill">{user.email}</span>
        <Button
          variant="secondary"
          onClick={async () => {
            await signOutUser();
            onSignOut();
          }}
        >
          <LogOut aria-hidden />
          Sair
        </Button>
      </div>
    </header>
  );
}

function Button({
  className,
  variant = "primary",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" }) {
  return <button className={cn("button", `button-${variant}`, className)} {...props} />;
}

function IconButton({
  label,
  children,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button className={cn("icon-button", className)} aria-label={label} title={label} {...props}>
      {children}
    </button>
  );
}

function TextInput({
  label,
  error,
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }) {
  return (
    <label className={cn("field", className)}>
      <span>{label}</span>
      <input {...props} />
      {error ? <small>{error}</small> : null}
    </label>
  );
}

function Textarea({
  label,
  error,
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; error?: string }) {
  return (
    <label className={cn("field", className)}>
      <span>{label}</span>
      <textarea {...props} />
      {error ? <small>{error}</small> : null}
    </label>
  );
}

function Select({
  label,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { label: string; children: React.ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      <div className="select-control">
        <select {...props}>{children}</select>
        <ChevronDown aria-hidden />
      </div>
    </label>
  );
}

function Panel({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="panel">
      <h2>
        {icon}
        {title}
      </h2>
      {children}
    </section>
  );
}

function ListToolbar({ label, onAdd }: { label: string; onAdd: () => void }) {
  return (
    <div className="list-toolbar">
      <span>{label}</span>
      <Button type="button" variant="secondary" onClick={onAdd}>
        <Plus aria-hidden />
        Adicionar
      </Button>
    </div>
  );
}

function Segmented({
  value,
  options,
  onChange,
}: {
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
}) {
  return (
    <div className="segmented" role="tablist">
      {options.map((option) => (
        <button
          type="button"
          key={option.value}
          className={option.value === value ? "active" : undefined}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

function FullScreenLoader({ label, compact }: { label: string; compact?: boolean }) {
  return (
    <div className={cn("loader", compact && "compact")}>
      <Loader2 className="spin" aria-hidden />
      <span>{label}</span>
    </div>
  );
}
