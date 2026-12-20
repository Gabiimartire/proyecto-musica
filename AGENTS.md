# Proyecto Música — Contexto para Agentes

## Objetivo
Prototipo analítico para cruzar dedicatorias musicales (encuestas, motivos, intenciones, correspondencia lírica y tonalidades).

## Stack
- Base de datos: PostgreSQL (Supabase / local)
- ETL: Python (pandas / psycopg)
- Frontend: React + Vite + Tailwind CSS

## Reglas de trabajo (ODD + SDD)
- Leer únicamente este archivo y la carpeta del `outcome` asignado.
- Ejecutar una sola tarea de `tasks.md` por vez.
- No refactorizar código fuera del alcance de la tarea actual.
- Al terminar, marcar `[x]` en `tasks.md` y reportar en máximo 5 líneas.

## Reglas de dominio críticas
- `diccionario_codigos` valida dimensión mediante FK compuesta `(codigo, dimension)`.
- `menciones` en `canciones` NO se persiste: se calcula en `v_canciones_menciones`.
- `acordes_key` deriva de `keys_acordes` por `key_nombre` (no se transcriben acordes reales).
- `letras_canciones` es de uso interno/privado: nunca exponer letras completas en endpoints públicos ni subir `data/raw/` a Git.