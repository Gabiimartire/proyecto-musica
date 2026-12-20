-- =============================================================================
-- OUT-04: Vistas analíticas para el Dashboard de cruces y progreso (PostgreSQL)
-- Proyecto Música
-- Privacidad: solo datos agregados; nunca se expone letra_completa ni textos libres.
-- =============================================================================

-- 1. Progreso general hacia la meta de 300 dedicatorias y completitud de canciones
CREATE OR REPLACE VIEW v_progreso_metas AS
WITH enc AS (
    SELECT COUNT(*) AS total_encuestas
    FROM encuestas
),
ded AS (
    SELECT COUNT(*) AS total_dedicatorias
    FROM dedicatorias
),
can AS (
    SELECT
        COUNT(*) AS total_canciones,
        COUNT(*) FILTER (WHERE c.key_nombre IS NOT NULL) AS canciones_con_key,
        COUNT(*) FILTER (WHERE c.key_nombre IS NULL) AS canciones_pendientes_key,
        COUNT(*) FILTER (WHERE lc.estado_letra = 'completa') AS canciones_letra_completa,
        COUNT(*) FILTER (
            WHERE lc.id_cancion IS NULL
               OR lc.estado_letra IN ('pendiente', 'parcial')
        ) AS canciones_pendientes_letra
    FROM canciones c
    LEFT JOIN letras_canciones lc
        ON lc.id_cancion = c.id_cancion
)
SELECT
    enc.total_encuestas,
    ded.total_dedicatorias,
    300::BIGINT AS meta_dedicatorias,
    GREATEST(300 - ded.total_dedicatorias, 0)::BIGINT AS dedicatorias_restantes,
    ROUND(ded.total_dedicatorias * 100.0 / 300, 2) AS pct_avance_meta,
    can.total_canciones,
    can.canciones_con_key,
    can.canciones_pendientes_key,
    CASE
        WHEN can.total_canciones = 0 THEN 0::NUMERIC(5, 2)
        ELSE ROUND(can.canciones_con_key * 100.0 / can.total_canciones, 2)
    END AS pct_canciones_con_key,
    can.canciones_letra_completa,
    can.canciones_pendientes_letra,
    CASE
        WHEN can.total_canciones = 0 THEN 0::NUMERIC(5, 2)
        ELSE ROUND(can.canciones_letra_completa * 100.0 / can.total_canciones, 2)
    END AS pct_letras_completas
FROM enc
CROSS JOIN ded
CROSS JOIN can;

-- 2. Frecuencias y porcentajes por dimensión y código (VIN, MOT, INT, REL, CON, NIV, DEC)
CREATE OR REPLACE VIEW v_frecuencias_codigos AS
WITH ocurrencias AS (
    SELECT 'vinculo'::TEXT AS dimension, cod_vinculo AS codigo
    FROM dedicatorias
    WHERE cod_vinculo IS NOT NULL
    UNION ALL
    SELECT 'motivo'::TEXT, cod_motivo_principal
    FROM dedicatorias
    WHERE cod_motivo_principal IS NOT NULL
    UNION ALL
    SELECT 'motivo'::TEXT, cod_motivo_secundario
    FROM dedicatorias
    WHERE cod_motivo_secundario IS NOT NULL
    UNION ALL
    SELECT 'intencion'::TEXT, cod_intencion_principal
    FROM dedicatorias
    WHERE cod_intencion_principal IS NOT NULL
    UNION ALL
    SELECT 'intencion'::TEXT, cod_intencion_secundaria
    FROM dedicatorias
    WHERE cod_intencion_secundaria IS NOT NULL
    UNION ALL
    SELECT 'correspondencia'::TEXT, cod_correspondencia
    FROM dedicatorias
    WHERE cod_correspondencia IS NOT NULL
    UNION ALL
    SELECT 'conocimiento'::TEXT, cod_conocimiento
    FROM dedicatorias
    WHERE cod_conocimiento IS NOT NULL
    UNION ALL
    SELECT 'profundidad'::TEXT, cod_profundidad
    FROM dedicatorias
    WHERE cod_profundidad IS NOT NULL
    UNION ALL
    SELECT 'decision'::TEXT, cod_decision
    FROM dedicatorias
    WHERE cod_decision IS NOT NULL
),
conteos AS (
    SELECT
        dc.dimension,
        dc.codigo,
        dc.etiqueta,
        COUNT(o.codigo) AS conteo
    FROM diccionario_codigos dc
    LEFT JOIN ocurrencias o
        ON o.dimension = dc.dimension
       AND o.codigo = dc.codigo
    WHERE dc.dimension IN (
        'vinculo',
        'motivo',
        'intencion',
        'correspondencia',
        'conocimiento',
        'profundidad',
        'decision'
    )
    GROUP BY
        dc.dimension,
        dc.codigo,
        dc.etiqueta
)
SELECT
    dimension,
    codigo,
    etiqueta,
    conteo,
    CASE
        WHEN SUM(conteo) OVER (PARTITION BY dimension) = 0 THEN 0::NUMERIC(5, 2)
        ELSE ROUND(conteo * 100.0 / SUM(conteo) OVER (PARTITION BY dimension), 2)
    END AS porcentaje
FROM conteos
ORDER BY
    dimension,
    conteo DESC,
    codigo;

-- 3. Matriz de cruce Vínculo (VIN) × Correspondencia (REL)
CREATE OR REPLACE VIEW v_cruce_vinculo_correspondencia AS
WITH pares AS (
    SELECT
        d.cod_vinculo,
        dv.etiqueta AS etiqueta_vinculo,
        d.cod_correspondencia,
        dr.etiqueta AS etiqueta_correspondencia,
        COUNT(*) AS conteo
    FROM dedicatorias d
    JOIN diccionario_codigos dv
        ON dv.codigo = d.cod_vinculo
       AND dv.dimension = 'vinculo'
    JOIN diccionario_codigos dr
        ON dr.codigo = d.cod_correspondencia
       AND dr.dimension = 'correspondencia'
    WHERE d.cod_vinculo IS NOT NULL
      AND d.cod_correspondencia IS NOT NULL
    GROUP BY
        d.cod_vinculo,
        dv.etiqueta,
        d.cod_correspondencia,
        dr.etiqueta
)
SELECT
    cod_vinculo,
    etiqueta_vinculo,
    cod_correspondencia,
    etiqueta_correspondencia,
    conteo,
    ROUND(conteo * 100.0 / SUM(conteo) OVER (PARTITION BY cod_vinculo), 2) AS pct_fila,
    ROUND(conteo * 100.0 / SUM(conteo) OVER (), 2) AS pct_total
FROM pares
ORDER BY
    cod_vinculo,
    cod_correspondencia;

-- 4. Matriz de cruce Conocimiento (CON) × Profundidad (NIV)
CREATE OR REPLACE VIEW v_cruce_conocimiento_profundidad AS
WITH pares AS (
    SELECT
        d.cod_conocimiento,
        dc.etiqueta AS etiqueta_conocimiento,
        d.cod_profundidad,
        dp.etiqueta AS etiqueta_profundidad,
        COUNT(*) AS conteo
    FROM dedicatorias d
    JOIN diccionario_codigos dc
        ON dc.codigo = d.cod_conocimiento
       AND dc.dimension = 'conocimiento'
    JOIN diccionario_codigos dp
        ON dp.codigo = d.cod_profundidad
       AND dp.dimension = 'profundidad'
    WHERE d.cod_conocimiento IS NOT NULL
      AND d.cod_profundidad IS NOT NULL
    GROUP BY
        d.cod_conocimiento,
        dc.etiqueta,
        d.cod_profundidad,
        dp.etiqueta
)
SELECT
    cod_conocimiento,
    etiqueta_conocimiento,
    cod_profundidad,
    etiqueta_profundidad,
    conteo,
    ROUND(conteo * 100.0 / SUM(conteo) OVER (PARTITION BY cod_conocimiento), 2) AS pct_fila,
    ROUND(conteo * 100.0 / SUM(conteo) OVER (), 2) AS pct_total
FROM pares
ORDER BY
    cod_conocimiento,
    cod_profundidad;
