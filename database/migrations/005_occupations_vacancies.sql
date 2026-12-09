-- Occupation of each hire/separation record (optional in the source CSV).
ALTER TABLE internal.fact_caged_dashboard_rows ADD COLUMN IF NOT EXISTS ocupacion TEXT;

CREATE INDEX IF NOT EXISTS idx_fact_dash_rows_ocupacion
    ON internal.fact_caged_dashboard_rows (uf, competenciamov, ocupacion);

-- Registered job vacancies (all workers, not only migrants), modeled on public
-- employment-service data such as Brazil's SINE or Colombia's Servicio Público de Empleo.
CREATE TABLE IF NOT EXISTS internal.fact_vacantes (
    uf TEXT NOT NULL,
    competenciamov TEXT NOT NULL,
    municipio_norm TEXT NOT NULL,
    municipio_raw TEXT,
    ocupacion TEXT NOT NULL,
    secao TEXT,
    vacantes INTEGER NOT NULL,
    salario_ofertado NUMERIC(14, 2)
);

CREATE INDEX IF NOT EXISTS idx_fact_vacantes_uf_comp_ocup
    ON internal.fact_vacantes (uf, competenciamov, ocupacion);
