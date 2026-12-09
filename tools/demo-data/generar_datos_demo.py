"""
Fictional demo data for Mapa del Empleo.

Writes two CSVs with source-neutral (Spanish) column names:
  dados_mapeados.csv  one row per formal hire (+1) or separation (-1) of a migrant worker,
                      shaped like Brazil's public CAGED microdata (which includes occupation).
  vacantes.csv        registered job vacancies for all workers by month, municipality and
                      occupation, shaped like public employment-service data (Brazil's SINE,
                      Colombia's Servicio Público de Empleo).

All values are invented. Municipality names are real Paraná (IBGE) names so they match
the map boundaries. Volumes and wages are kept in realistic ranges for the region.

Usage: python generar_datos_demo.py municipios.csv OUTPUT_DIR
"""
import csv
import random
import sys
from pathlib import Path

random.seed(2025)

MUN_LIST, OUT_DIR = sys.argv[1], Path(sys.argv[2])
OUT_DIR.mkdir(parents=True, exist_ok=True)

municipios = [r["nome"] for r in csv.DictReader(open(MUN_LIST, encoding="utf-8")) if r["codigo_uf"] == "41"]

# Migrant hiring concentrates in metro Curitiba and the western agro-industry hubs.
peso_migrantes = {
    "Curitiba": 400, "Cascavel": 160, "Foz do Iguaçu": 120, "Toledo": 110, "Maringá": 110,
    "Londrina": 100, "São José dos Pinhais": 90, "Ponta Grossa": 70, "Pinhais": 50, "Colombo": 50,
    "Araucária": 45, "Medianeira": 45, "Palotina": 40, "Marechal Cândido Rondon": 40,
    "Cafelândia": 35, "Matelândia": 30, "Guarapuava": 30, "Francisco Beltrão": 30,
    "Pato Branco": 25, "Dois Vizinhos": 25, "Arapongas": 25, "Apucarana": 20, "Umuarama": 20,
    "Campo Mourão": 20, "Paranaguá": 20, "Fazenda Rio Grande": 20, "Campo Largo": 15,
}
pesos_mun_migr = [peso_migrantes.get(m, random.choice([0, 0, 1, 1, 2, 3])) for m in municipios]

# Vacancies follow overall population and economic size more than migrant settlement.
peso_vagas = {
    "Curitiba": 900, "Londrina": 260, "Maringá": 230, "Ponta Grossa": 180, "Cascavel": 170,
    "São José dos Pinhais": 160, "Foz do Iguaçu": 130, "Colombo": 90, "Guarapuava": 90,
    "Paranaguá": 80, "Araucária": 75, "Toledo": 75, "Apucarana": 60, "Pinhais": 60,
    "Campo Largo": 55, "Arapongas": 50, "Umuarama": 45, "Francisco Beltrão": 45,
    "Pato Branco": 40, "Campo Mourão": 40, "Fazenda Rio Grande": 40, "Medianeira": 25,
    "Palotina": 20, "Marechal Cândido Rondon": 25, "Cafelândia": 15, "Matelândia": 12,
}

# Occupations (CBO 2002 titles) by sector:
# (title, migrant-hire weight, vacancy weight, base wage R$, separation rate)
SETORES = {
    "Indústrias de Transformação": [
        ("Alimentador de linha de produção", 40, 18, 2150, 0.55),
        ("Magarefe", 22, 6, 2300, 0.58),
        ("Operador de máquinas fixas", 6, 8, 2600, 0.42),
        ("Costureiro", 4, 5, 1950, 0.45),
        ("Soldador", 3, 5, 2900, 0.38),
    ],
    "Comércio": [
        ("Repositor de mercadorias", 14, 12, 1900, 0.48),
        ("Operador de caixa", 8, 14, 1850, 0.50),
        ("Vendedor de comércio varejista", 6, 20, 2200, 0.45),
        ("Atendente de lojas e mercados", 6, 10, 1800, 0.50),
    ],
    "Construção": [
        ("Servente de obras", 20, 9, 2100, 0.52),
        ("Pedreiro", 8, 8, 2700, 0.45),
        ("Eletricista de instalações", 2, 4, 3000, 0.35),
    ],
    "Alojamento e Alimentação": [
        ("Cozinheiro geral", 9, 7, 2050, 0.50),
        ("Atendente de lanchonete", 8, 8, 1750, 0.55),
        ("Garçom", 5, 6, 1850, 0.52),
    ],
    "Transporte e Armazenagem": [
        ("Auxiliar de logística", 8, 9, 2000, 0.45),
        ("Motorista de caminhão", 3, 12, 3300, 0.35),
        ("Ajudante de motorista", 4, 3, 1900, 0.48),
    ],
    "Atividades Administrativas": [
        ("Faxineiro", 18, 10, 1750, 0.48),
        ("Porteiro", 3, 5, 1900, 0.38),
        ("Auxiliar administrativo", 2, 18, 2100, 0.36),
    ],
    "Agricultura, Pecuária e Pesca": [
        ("Trabalhador agropecuário em geral", 9, 6, 2000, 0.50),
        ("Trabalhador da avicultura de corte", 6, 3, 2050, 0.52),
    ],
    "Saúde e Serviços Sociais": [
        ("Técnico de enfermagem", 2, 14, 2600, 0.30),
        ("Cuidador de idosos", 4, 5, 1900, 0.42),
    ],
    "Informação e Comunicação": [
        ("Analista de desenvolvimento de sistemas", 1, 6, 5200, 0.25),
        ("Operador de telemarketing", 4, 6, 1700, 0.55),
    ],
}
OCUPACOES = [(setor, *occ) for setor, occs in SETORES.items() for occ in occs]

# (country, region, weight, education skew: higher = more schooling)
paises = [
    ("Venezuela", "América do Sul", 45, 0.15), ("Haiti", "América Central e Caribe", 22, -0.10),
    ("Paraguai", "América do Sul", 9, -0.05), ("Argentina", "América do Sul", 5, 0.20),
    ("Colômbia", "América do Sul", 4, 0.15), ("Cuba", "América Central e Caribe", 4, 0.25),
    ("Bolívia", "América do Sul", 3, 0.0), ("Peru", "América do Sul", 2, 0.05),
    ("Senegal", "África", 2, -0.10), ("Angola", "África", 1, 0.0), ("Bangladesh", "Ásia", 1, -0.05),
    ("Portugal", "Europa", 1, 0.30), ("Afeganistão", "Ásia", 1, 0.0),
]
# Country affinities: some nationalities cluster in certain sectors (common in public data).
afinidade = {
    "Haiti": {"Indústrias de Transformação": 1.6, "Construção": 1.3, "Agricultura, Pecuária e Pesca": 1.4},
    "Venezuela": {"Comércio": 1.3, "Alojamento e Alimentação": 1.3, "Atividades Administrativas": 1.2},
    "Paraguai": {"Construção": 1.6, "Agricultura, Pecuária e Pesca": 1.5},
    "Argentina": {"Comércio": 1.3, "Informação e Comunicação": 1.8},
    "Colômbia": {"Alojamento e Alimentação": 1.3, "Saúde e Serviços Sociais": 1.5},
    "Cuba": {"Saúde e Serviços Sociais": 2.5},
    "Senegal": {"Comércio": 1.8},
    "Bangladesh": {"Indústrias de Transformação": 2.0},
    "Afeganistão": {"Indústrias de Transformação": 1.8},
}

faixas = [("Menos de 18 anos", 1), ("18 a 24 anos", 20), ("25 a 29 anos", 22), ("30 a 39 anos", 32),
          ("40 a 49 anos", 17), ("50 a 64 anos", 7), ("65 anos ou mais", 1)]
instrucao = [("Fundamental Incompleto", 0.90), ("Fundamental Completo", 0.95), ("Médio Incompleto", 0.97),
             ("Médio Completo", 1.00), ("Superior Incompleto", 1.08), ("Superior Completo", 1.25),
             ("Pós-graduação", 1.45)]
instr_pesos_base = [10, 10, 10, 48, 8, 12, 2]
categorias = [("Empregado CLT - Geral", 88), ("Contrato por prazo determinado", 6),
              ("Aprendiz", 2), ("Contrato intermitente", 4)]
racacor = [("Branca", 30), ("Parda", 35), ("Preta", 25), ("Amarela", 2), ("Indígena", 1), ("Não informada", 7)]

SALARIO_MINIMO = 1518  # national minimum wage, 2025


def br(valor: float) -> str:
    return f"{valor:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")


def pick(opcoes):
    return random.choices(opcoes, weights=[o[-1] for o in opcoes])[0]


def instr_pesos(skew: float):
    # Shift weight toward higher schooling for positive skew.
    return [w * (1 + skew * (i - 3) / 3) for i, w in enumerate(instr_pesos_base)]


meses = [f"2025{m:02d}" for m in range(1, 13)]
# Seasonality: retail/food services hire more toward year-end; agriculture peaks at harvest.
sazonal = {11: 1.12, 12: 1.15, 2: 0.95, 3: 1.05}

# ---- Migrant hires and separations ---------------------------------------------------------
cols = ["mes", "movimiento", "estado", "municipio", "pais_origen", "region_origen", "sector", "ocupacion",
        "tipo_contrato", "sexo", "nivel_educativo", "grupo_edad", "grupo_etnico", "salario"]
total = 0
with open(OUT_DIR / "dados_mapeados.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    w.writerow(cols)
    for i, mes in enumerate(meses):
        n = int(1400 * (1 + 0.03 * i) * sazonal.get(i + 1, 1.0) * random.uniform(0.93, 1.07))
        for _ in range(n):
            pais, regiao, _p, skew = random.choices(paises, weights=[p[2] for p in paises])[0]
            aff = afinidade.get(pais, {})
            setor, ocup, peso_m, _pv, base, taxa_sep = random.choices(
                OCUPACOES, weights=[o[2] * aff.get(o[0], 1.0) for o in OCUPACOES]
            )[0]
            mult_ed = random.choices(instrucao, weights=instr_pesos(skew))[0]
            nivel, mult = mult_ed
            # Cuban health workers and Argentine developers skew to higher schooling.
            if ocup in ("Técnico de enfermagem", "Analista de desenvolvimento de sistemas"):
                nivel, mult = random.choice([("Superior Incompleto", 1.08), ("Superior Completo", 1.25)])
            fem_share = 0.75 if setor == "Saúde e Serviços Sociais" else 0.45 if ocup in (
                "Faxineiro", "Costureiro", "Operador de caixa", "Atendente de lojas e mercados") else 0.30
            sexo = "Feminino" if random.random() < fem_share else "Masculino"
            sal = base * mult * random.lognormvariate(0, 0.14) * (0.93 if sexo == "Feminino" else 1.0)
            movimiento = -1 if random.random() < taxa_sep * random.uniform(0.9, 1.1) * 0.85 else 1
            w.writerow([
                mes, movimiento, "PR",
                random.choices(municipios, weights=pesos_mun_migr)[0],
                pais, regiao, setor, ocup,
                pick(categorias)[0], sexo, nivel, pick(faixas)[0], pick(racacor)[0],
                br(max(sal, SALARIO_MINIMO)),
            ])
            total += 1

# ---- Registered vacancies (all workers) ----------------------------------------------------
vac_cols = ["mes", "estado", "municipio", "sector", "ocupacion", "vacantes", "salario_ofrecido"]
municipios_vagas = [m for m in municipios if m in peso_vagas]
outros = [m for m in municipios if m not in peso_vagas]
vac_rows = 0
vac_total = 0
with open(OUT_DIR / "vacantes.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    w.writerow(vac_cols)
    for i, mes in enumerate(meses):
        mes_factor = sazonal.get(i + 1, 1.0) * random.uniform(0.92, 1.08)
        # Larger cities: every occupation; ~11k vacancies a month across the state.
        for m in municipios_vagas:
            for setor, ocup, _pm, peso_v, base, _ts in OCUPACOES:
                media = peso_vagas[m] * peso_v * 0.014 * mes_factor
                n = max(0, int(random.gauss(media, media ** 0.5)))
                if n == 0:
                    continue
                w.writerow([mes, "PR", m, setor, ocup, n, br(max(base * random.uniform(0.95, 1.12), SALARIO_MINIMO))])
                vac_rows += 1
                vac_total += n
        # Smaller towns: a handful of postings in a few occupations.
        for m in random.sample(outros, k=60):
            for setor, ocup, _pm, peso_v, base, _ts in random.sample(OCUPACOES, k=3):
                n = random.randint(1, 4)
                w.writerow([mes, "PR", m, setor, ocup, n, br(max(base * random.uniform(0.92, 1.05), SALARIO_MINIMO))])
                vac_rows += 1
                vac_total += n

print(f"{total} registros de empleo -> {OUT_DIR / 'dados_mapeados.csv'}")
print(f"{vac_rows} filas / {vac_total} vacantes -> {OUT_DIR / 'vacantes.csv'}")
