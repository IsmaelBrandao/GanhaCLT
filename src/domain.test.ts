import { describe, expect, it } from "vitest";
import {
  basicsSchema,
  createResume,
  estimateFitFromContent,
  estimateResumePressure,
  normalizeContent,
  sampleContent,
} from "./domain";

describe("resume domain", () => {
  it("validates required basics", () => {
    expect(() => basicsSchema.parse({ fullName: "A", email: "bad" })).toThrow();
    expect(() => basicsSchema.parse({ fullName: "Ana Silva", email: "ana@email.com" })).not.toThrow();
    expect(() => basicsSchema.parse({ fullName: "", email: "" })).not.toThrow();
  });

  it("normalizes list content before saving", () => {
    const normalized = normalizeContent({
      ...sampleContent,
      skills: [" Organização ", "", "Atendimento"],
      experiences: [{ ...sampleContent.experiences[0], bullets: [" Vendas ", ""] }],
    });

    expect(normalized.skills).toEqual(["Organização", "Atendimento"]);
    expect(normalized.experiences[0].bullets).toEqual(["Vendas"]);
  });

  it("estimates content pressure and overflow", () => {
    const compact = estimateFitFromContent(sampleContent);
    const long = estimateFitFromContent({
      ...sampleContent,
      summary: "Resultado ".repeat(500),
      experiences: Array.from({ length: 8 }, (_, index) => ({
        role: `Cargo ${index}`,
        company: `Empresa ${index}`,
        start: "01/2020",
        end: "12/2024",
        bullets: ["Responsabilidade com resultado mensuravel ".repeat(10)],
      })),
    });

    expect(estimateResumePressure(sampleContent)).toBeGreaterThan(0);
    expect(compact.status).toBe("fits");
    expect(long.status).toBe("overflow");
  });

  it("creates an editable resume document with sidebar template by default", () => {
    const resume = createResume("user-1");
    expect(resume.templateId).toBe("sidebar-modern");
    expect(resume.content.basics.fullName).toContain("Emilly");
  });

  it("creates the aviation template with optional detailed sections", () => {
    const resume = createResume("user-1", "aviation-complete");
    expect(resume.title).toBe("Currículo aviação");
    expect(resume.content.objective).toContain("Comissária");
    expect(resume.content.documents.length).toBeGreaterThan(0);
    expect(resume.content.technicalCourses[0].name).toContain("Comissária");
  });
});
