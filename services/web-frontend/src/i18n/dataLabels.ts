/**
 * Translations for values that come from the data itself (country names, sectors,
 * age ranges, education levels, sex). The database keeps the Portuguese originals;
 * these maps only change what is displayed. Unknown values are shown unchanged.
 */
import type { Lang } from "./translations";

type Pair = { es: string; en: string };

function key(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function build(entries: Record<string, Pair>): Map<string, Pair> {
  return new Map(Object.entries(entries).map(([pt, pair]) => [key(pt), pair]));
}

const SEXO = build({
  Masculino: { es: "Masculino", en: "Male" },
  Feminino: { es: "Femenino", en: "Female" },
  Homem: { es: "Hombre", en: "Male" },
  Mulher: { es: "Mujer", en: "Female" },
});

const INSTRUCAO = build({
  "Sem instrução": { es: "Sin instrucción", en: "No schooling" },
  Analfabeto: { es: "Analfabeto", en: "No schooling" },
  "Fundamental Incompleto": { es: "Básica incompleta", en: "Some elementary school" },
  "Fundamental Completo": { es: "Básica completa", en: "Elementary school" },
  "Médio Incompleto": { es: "Media incompleta", en: "Some high school" },
  "Médio Completo": { es: "Media completa", en: "High school" },
  "Superior Incompleto": { es: "Superior incompleta", en: "Some college" },
  "Superior Completo": { es: "Superior completa", en: "College degree" },
  "Pós-graduação": { es: "Posgrado", en: "Postgraduate" },
  Mestrado: { es: "Maestría", en: "Master's degree" },
  Doutorado: { es: "Doctorado", en: "Doctorate" },
});

const SECAO = build({
  "Indústrias de Transformação": { es: "Industria manufacturera", en: "Manufacturing" },
  "Indústria de Transformação": { es: "Industria manufacturera", en: "Manufacturing" },
  Indústria: { es: "Industria", en: "Industry" },
  "Indústrias Extrativas": { es: "Industrias extractivas", en: "Mining and quarrying" },
  Comércio: { es: "Comercio", en: "Trade" },
  "Comércio; Reparação de Veículos Automotores e Motocicletas": {
    es: "Comercio y reparación de vehículos",
    en: "Wholesale and retail trade",
  },
  Construção: { es: "Construcción", en: "Construction" },
  "Alojamento e Alimentação": { es: "Alojamiento y alimentación", en: "Accommodation and food services" },
  "Transporte e Armazenagem": { es: "Transporte y almacenamiento", en: "Transportation and storage" },
  "Transporte, Armazenagem e Correio": { es: "Transporte y almacenamiento", en: "Transportation and storage" },
  "Atividades Administrativas": { es: "Actividades administrativas", en: "Administrative services" },
  "Atividades Administrativas e Serviços Complementares": {
    es: "Actividades administrativas",
    en: "Administrative services",
  },
  "Agricultura, Pecuária e Pesca": { es: "Agricultura, ganadería y pesca", en: "Agriculture, livestock and fishing" },
  "Agricultura, Pecuária, Produção Florestal, Pesca e Aquicultura": {
    es: "Agricultura, ganadería y pesca",
    en: "Agriculture, livestock and fishing",
  },
  Agropecuária: { es: "Agropecuaria", en: "Agriculture" },
  "Saúde e Serviços Sociais": { es: "Salud y servicios sociales", en: "Health and social services" },
  "Saúde Humana e Serviços Sociais": { es: "Salud y servicios sociales", en: "Health and social services" },
  "Informação e Comunicação": { es: "Información y comunicación", en: "Information and communication" },
  Serviços: { es: "Servicios", en: "Services" },
  Educação: { es: "Educación", en: "Education" },
  "Administração Pública, Defesa e Seguridade Social": { es: "Administración pública", en: "Public administration" },
  "Outras Atividades de Serviços": { es: "Otras actividades de servicios", en: "Other services" },
  "Serviços Domésticos": { es: "Servicio doméstico", en: "Domestic work" },
  "Atividades Profissionais, Científicas e Técnicas": {
    es: "Actividades profesionales, científicas y técnicas",
    en: "Professional, scientific and technical services",
  },
  "Atividades Financeiras, de Seguros e Serviços Relacionados": {
    es: "Actividades financieras y de seguros",
    en: "Finance and insurance",
  },
  "Atividades Imobiliárias": { es: "Actividades inmobiliarias", en: "Real estate" },
  "Artes, Cultura, Esporte e Recreação": { es: "Artes, cultura y recreación", en: "Arts, culture and recreation" },
  "Água, Esgoto, Atividades de Gestão de Resíduos e Descontaminação": {
    es: "Agua, saneamiento y residuos",
    en: "Water, sewage and waste management",
  },
  "Eletricidade e Gás": { es: "Electricidad y gas", en: "Electricity and gas" },
});

const PAIS = build({
  Afeganistão: { es: "Afganistán", en: "Afghanistan" },
  "África do Sul": { es: "Sudáfrica", en: "South Africa" },
  Alemanha: { es: "Alemania", en: "Germany" },
  Angola: { es: "Angola", en: "Angola" },
  Argentina: { es: "Argentina", en: "Argentina" },
  Bangladesh: { es: "Bangladés", en: "Bangladesh" },
  Bolívia: { es: "Bolivia", en: "Bolivia" },
  "Cabo Verde": { es: "Cabo Verde", en: "Cape Verde" },
  Chile: { es: "Chile", en: "Chile" },
  China: { es: "China", en: "China" },
  Colômbia: { es: "Colombia", en: "Colombia" },
  "Coreia do Sul": { es: "Corea del Sur", en: "South Korea" },
  "Costa Rica": { es: "Costa Rica", en: "Costa Rica" },
  Cuba: { es: "Cuba", en: "Cuba" },
  Egito: { es: "Egipto", en: "Egypt" },
  "El Salvador": { es: "El Salvador", en: "El Salvador" },
  Equador: { es: "Ecuador", en: "Ecuador" },
  Espanha: { es: "España", en: "Spain" },
  "Estados Unidos": { es: "Estados Unidos", en: "United States" },
  Filipinas: { es: "Filipinas", en: "Philippines" },
  França: { es: "Francia", en: "France" },
  Gana: { es: "Ghana", en: "Ghana" },
  Guatemala: { es: "Guatemala", en: "Guatemala" },
  Guiana: { es: "Guyana", en: "Guyana" },
  "Guiné-Bissau": { es: "Guinea-Bisáu", en: "Guinea-Bissau" },
  Haiti: { es: "Haití", en: "Haiti" },
  Honduras: { es: "Honduras", en: "Honduras" },
  Índia: { es: "India", en: "India" },
  Irã: { es: "Irán", en: "Iran" },
  Iraque: { es: "Irak", en: "Iraq" },
  Itália: { es: "Italia", en: "Italy" },
  Jamaica: { es: "Jamaica", en: "Jamaica" },
  Japão: { es: "Japón", en: "Japan" },
  Líbano: { es: "Líbano", en: "Lebanon" },
  Marrocos: { es: "Marruecos", en: "Morocco" },
  México: { es: "México", en: "Mexico" },
  Moçambique: { es: "Mozambique", en: "Mozambique" },
  Nicarágua: { es: "Nicaragua", en: "Nicaragua" },
  Nigéria: { es: "Nigeria", en: "Nigeria" },
  Panamá: { es: "Panamá", en: "Panama" },
  Paquistão: { es: "Pakistán", en: "Pakistan" },
  Paraguai: { es: "Paraguay", en: "Paraguay" },
  Peru: { es: "Perú", en: "Peru" },
  Portugal: { es: "Portugal", en: "Portugal" },
  "República Democrática do Congo": { es: "República Democrática del Congo", en: "DR Congo" },
  "República Dominicana": { es: "República Dominicana", en: "Dominican Republic" },
  Rússia: { es: "Rusia", en: "Russia" },
  Senegal: { es: "Senegal", en: "Senegal" },
  Síria: { es: "Siria", en: "Syria" },
  Suriname: { es: "Surinam", en: "Suriname" },
  Ucrânia: { es: "Ucrania", en: "Ukraine" },
  Uruguai: { es: "Uruguay", en: "Uruguay" },
  Venezuela: { es: "Venezuela", en: "Venezuela" },
});

const CONTINENTE = build({
  "América do Sul": { es: "América del Sur", en: "South America" },
  "América Central e Caribe": { es: "Centroamérica y el Caribe", en: "Central America and the Caribbean" },
  "América do Norte": { es: "América del Norte", en: "North America" },
  África: { es: "África", en: "Africa" },
  Ásia: { es: "Asia", en: "Asia" },
  Europa: { es: "Europa", en: "Europe" },
  Oceania: { es: "Oceanía", en: "Oceania" },
});

const OCUPACAO = build({
  "Alimentador de linha de produção": { es: "Operario de línea de producción", en: "Production line worker" },
  Magarefe: { es: "Operario de faenado", en: "Meat processing worker" },
  "Operador de máquinas fixas": { es: "Operador de maquinaria", en: "Machine operator" },
  Costureiro: { es: "Costurero", en: "Sewing machine operator" },
  Soldador: { es: "Soldador", en: "Welder" },
  "Repositor de mercadorias": { es: "Reponedor de mercancías", en: "Shelf stocker" },
  "Operador de caixa": { es: "Cajero", en: "Cashier" },
  "Vendedor de comércio varejista": { es: "Vendedor minorista", en: "Retail salesperson" },
  "Atendente de lojas e mercados": { es: "Dependiente de tienda", en: "Store clerk" },
  "Servente de obras": { es: "Ayudante de obra", en: "Construction laborer" },
  Pedreiro: { es: "Albañil", en: "Bricklayer" },
  "Eletricista de instalações": { es: "Electricista", en: "Electrician" },
  "Cozinheiro geral": { es: "Cocinero", en: "Cook" },
  "Atendente de lanchonete": { es: "Auxiliar de cafetería", en: "Fast food worker" },
  Garçom: { es: "Mesero", en: "Waiter" },
  "Auxiliar de logística": { es: "Auxiliar de logística", en: "Logistics assistant" },
  "Motorista de caminhão": { es: "Conductor de camión", en: "Truck driver" },
  "Ajudante de motorista": { es: "Ayudante de conductor", en: "Driver's helper" },
  Faxineiro: { es: "Personal de limpieza", en: "Cleaner" },
  Porteiro: { es: "Portero", en: "Doorman" },
  "Auxiliar administrativo": { es: "Auxiliar administrativo", en: "Administrative assistant" },
  "Trabalhador agropecuário em geral": { es: "Trabajador agropecuario", en: "Farmworker" },
  "Trabalhador da avicultura de corte": { es: "Trabajador avícola", en: "Poultry farm worker" },
  "Técnico de enfermagem": { es: "Técnico de enfermería", en: "Nursing technician" },
  "Cuidador de idosos": { es: "Cuidador de adultos mayores", en: "Elder caregiver" },
  "Analista de desenvolvimento de sistemas": { es: "Desarrollador de software", en: "Software developer" },
  "Operador de telemarketing": { es: "Operador de centro de llamadas", en: "Call center agent" },
});

/** Age ranges follow patterns ("18 a 24 anos"), so they are translated by rule. */
function translateFaixa(value: string, lang: Exclude<Lang, "pt">): string | null {
  const k = key(value);
  let m = k.match(/^menos de (\d+) anos$/);
  if (m) return lang === "es" ? `Menos de ${m[1]} años` : `Under ${m[1]}`;
  m = k.match(/^(\d+) a (\d+) anos$/);
  if (m) return lang === "es" ? `${m[1]} a ${m[2]} años` : `${m[1]}–${m[2]}`;
  m = k.match(/^(\d+) anos ou mais$/) ?? k.match(/^(\d+) ou mais$/);
  if (m) return lang === "es" ? `${m[1]} años o más` : `${m[1]} and over`;
  return null;
}

export type DataField = "sexo" | "nivel_instrucao" | "secao" | "pais" | "continente" | "faixa_etaria" | "ocupacion";

const MAPS: Record<Exclude<DataField, "faixa_etaria">, Map<string, Pair>> = {
  sexo: SEXO,
  nivel_instrucao: INSTRUCAO,
  secao: SECAO,
  pais: PAIS,
  continente: CONTINENTE,
  ocupacion: OCUPACAO,
};

export function translateDataLabel(field: DataField, value: string, lang: Lang): string {
  if (lang === "pt" || !value) return value;
  if (field === "faixa_etaria") return translateFaixa(value, lang) ?? value;
  return MAPS[field].get(key(value))?.[lang] ?? value;
}
