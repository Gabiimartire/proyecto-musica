-- =============================================================================
-- OUT-01: Índices analíticos y vista v_canciones_menciones (PostgreSQL)
-- Proyecto Música
-- =============================================================================

-- Índices en dedicatorias
CREATE INDEX idx_dedicatorias_id_encuesta
    ON dedicatorias (id_encuesta);

CREATE INDEX idx_dedicatorias_id_cancion
    ON dedicatorias (id_cancion);

CREATE INDEX idx_dedicatorias_cod_vinculo
    ON dedicatorias (cod_vinculo);

CREATE INDEX idx_dedicatorias_cod_motivo_principal
    ON dedicatorias (cod_motivo_principal);

CREATE INDEX idx_dedicatorias_cod_intencion_principal
    ON dedicatorias (cod_intencion_principal);

-- Vista de canciones con acordes derivados y conteo dinámico de menciones
CREATE OR REPLACE VIEW v_canciones_menciones AS
SELECT
    c.id_cancion,
    c.nombre_cancion,
    c.artista,
    c.genero_musical,
    c.significado_cancion,
    c.autor_original,
    c.fecha_publicacion,
    c.precision_fecha,
    c.key_nombre,
    ka.acordes_diatonicos AS acordes_key,
    COUNT(d.id_dedicatoria) AS menciones_calc
FROM canciones c
LEFT JOIN keys_acordes ka
    ON ka.key_nombre = c.key_nombre
LEFT JOIN dedicatorias d
    ON d.id_cancion = c.id_cancion
GROUP BY
    c.id_cancion,
    ka.acordes_diatonicos;
