import { describe, expect, it } from "vitest";
import { DICTIONARIES, LANGUAGES } from "./translations";
import { translateDataLabel } from "./dataLabels";
import { createI18n } from "./context";

describe("translations", () => {
  it("every language defines every key with non-empty text", () => {
    const keys = Object.keys(DICTIONARIES.pt).sort();
    for (const lang of LANGUAGES) {
      expect(Object.keys(DICTIONARIES[lang]).sort()).toEqual(keys);
      for (const key of keys) {
        expect(DICTIONARIES[lang][key as keyof typeof DICTIONARIES.pt].trim()).not.toBe("");
      }
    }
  });
});

describe("data labels", () => {
  it("translates known values regardless of accents and case", () => {
    expect(translateDataLabel("pais", "Colômbia", "en")).toBe("Colombia");
    expect(translateDataLabel("pais", "COLOMBIA", "es")).toBe("Colombia");
    expect(translateDataLabel("secao", "Indústrias de Transformação", "en")).toBe("Manufacturing");
    expect(translateDataLabel("sexo", "Feminino", "en")).toBe("Female");
    expect(translateDataLabel("nivel_instrucao", "Médio Completo", "es")).toBe("Media completa");
  });

  it("translates age ranges by pattern", () => {
    expect(translateDataLabel("faixa_etaria", "18 a 24 anos", "en")).toBe("18–24");
    expect(translateDataLabel("faixa_etaria", "Menos de 18 anos", "es")).toBe("Menos de 18 años");
    expect(translateDataLabel("faixa_etaria", "65 anos ou mais", "en")).toBe("65 and over");
  });

  it("leaves Portuguese and unknown values unchanged", () => {
    expect(translateDataLabel("pais", "Haiti", "pt")).toBe("Haiti");
    expect(translateDataLabel("pais", "Atlântida", "en")).toBe("Atlântida");
  });
});

describe("formatting", () => {
  it("formats months and placeholders per language", () => {
    const en = createI18n("en", () => undefined);
    expect(en.month("2025-03")).toMatch(/Mar/);
    expect(en.month("not-a-month")).toBe("not-a-month");
    expect(en.money(null)).toBe("—");
  });
});
