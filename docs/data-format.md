# Mapa del Empleo: data format

The loader reads two CSV files from `data-lake/prata/`. Column names are source-neutral, so
public employment records from other countries can be mapped by renaming columns, with no
code changes. The original Brazilian (CAGED) names are still accepted.

## `dados_mapeados.csv`: formal hires and separations of migrant workers

One row per hire (`movimiento` = 1) or separation (`movimiento` = -1).

| Column | Required | Example | Also accepted |
|---|---|---|---|
| `mes` | yes | `202512` or `2025-12` | `competenciamov`, `periodo` |
| `movimiento` | yes | `1` / `-1` | `saldomovimentacao` |
| `estado` | yes | `PR` | `uf`, `departamento` |
| `municipio` | yes | `Cascavel` | |
| `pais_origen` | yes | `Venezuela` | `pais`, `nacionalidad` |
| `sector` | yes | `Construção` | `secao` |
| `sexo` | yes | `Feminino` | |
| `nivel_educativo` | yes | `Médio Completo` | `nivel_instrucao`, `escolaridade` |
| `grupo_edad` | yes | `25 a 29 anos` | `faixa_etaria` |
| `salario` | yes | `2.350,00` or `2350.00` | `valorsalariofixo` |
| `ocupacion` | no | `Servente de obras` | `cbo2002ocupacao` |
| `region_origen` | no | `América do Sul` | `continente` |
| `tipo_contrato` | no | `Empregado CLT - Geral` | `categoria` |
| `grupo_etnico` | no | `Parda` | `racacor` |

## `vacantes.csv`: registered job vacancies (all workers)

Optional. Modeled on public employment-service data (Brazil's SINE, Colombia's Servicio
Público de Empleo).

| Column | Required | Example |
|---|---|---|
| `mes` | yes | `202512` |
| `estado` | yes | `PR` |
| `municipio` | yes | `Londrina` |
| `ocupacion` | yes | `Motorista de caminhão` |
| `vacantes` | yes | `12` |
| `sector` | no | `Transporte e Armazenagem` |
| `salario_ofrecido` | no | `3.300,00` |

## Privacy

Groups with fewer than `MIN_CELL_SIZE` records (default 5) are left out of every API
response and of the map layer. Set it in `infra/.env`.

## Demo data

`tools/demo-data/generar_datos_demo.py` writes fictional files in this format for Paraná.
All values are invented; only the municipality names are real.
