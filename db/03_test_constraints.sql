-- =============================================================================
-- OUT-01: Pruebas negativas de integridad referencial y CHECK constraints
-- Proyecto Música
-- Cada prueba corre en su propia transacción con ROLLBACK para no alterar datos.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Prueba 1: Código de dimensión cruzada (debe fallar fk_encuestas_cod_edad)
-- -----------------------------------------------------------------------------
BEGIN;

INSERT INTO diccionario_codigos (codigo, dimension, etiqueta)
VALUES ('TEST_GEN_01', 'genero', 'Genero de prueba')
ON CONFLICT (codigo) DO NOTHING;

DO $$
BEGIN
    INSERT INTO encuestas (cod_edad)
    VALUES ('TEST_GEN_01');

    RAISE EXCEPTION 'FALLO PRUEBA 1: se permitió código de dimensión cruzada en encuestas.cod_edad';
EXCEPTION
    WHEN foreign_key_violation THEN
        RAISE NOTICE 'OK PRUEBA 1: DB rechazó código de dimensión cruzada (%).', SQLERRM;
END $$;

ROLLBACK;

-- -----------------------------------------------------------------------------
-- Prueba 2: Motivos duplicados (debe fallar ck_motivos)
-- -----------------------------------------------------------------------------
BEGIN;

INSERT INTO diccionario_codigos (codigo, dimension, etiqueta)
VALUES ('TEST_MOT_01', 'motivo', 'Motivo de prueba')
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO encuestas (id_encuesta, origen)
VALUES (999991, 'test');

INSERT INTO canciones (id_cancion, nombre_cancion, artista)
VALUES (999991, '__test_cancion__', '__test_artista__');

DO $$
BEGIN
    INSERT INTO dedicatorias (
        id_encuesta,
        id_cancion,
        cod_motivo_principal,
        cod_motivo_secundario
    )
    VALUES (999991, 999991, 'TEST_MOT_01', 'TEST_MOT_01');

    RAISE EXCEPTION 'FALLO PRUEBA 2: se permitieron motivos duplicados en dedicatorias';
EXCEPTION
    WHEN check_violation THEN
        RAISE NOTICE 'OK PRUEBA 2: DB rechazó motivos duplicados (%).', SQLERRM;
END $$;

ROLLBACK;

-- -----------------------------------------------------------------------------
-- Prueba 3: Estado de letra inválido (debe fallar ck_estado_letra)
-- -----------------------------------------------------------------------------
BEGIN;

INSERT INTO canciones (id_cancion, nombre_cancion, artista)
VALUES (999992, '__test_cancion_2__', '__test_artista_2__');

DO $$
BEGIN
    INSERT INTO letras_canciones (id_cancion, estado_letra)
    VALUES (999992, 'estado_invalido');

    RAISE EXCEPTION 'FALLO PRUEBA 3: se permitió estado_letra inválido en letras_canciones';
EXCEPTION
    WHEN check_violation THEN
        RAISE NOTICE 'OK PRUEBA 3: DB rechazó estado_letra inválido (%).', SQLERRM;
END $$;

ROLLBACK;
