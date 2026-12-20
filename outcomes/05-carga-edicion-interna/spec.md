# Spec — OUT-05

- Ruta interna `/admin` (o `/gestion`) protegida por login de Supabase Auth o flag de entorno local (`VITE_ENABLE_ADMIN=true`) para que nunca quede abierta en un deploy público.
- Dos pestañas o filtros rápidos sobre el listado de canciones:
  1. **Keys pendientes** (`key_nombre IS NULL`): selector dropdown con las 26 tonalidades de `keys_acordes` y guardado directo (`UPDATE canciones`).
  2. **Letras pendientes** (`estado_letra = 'Pendiente'`): editor con `idioma`, selector de `estado_letra`, textarea para `letra_completa` y `notas_letra` (`UPDATE letras_canciones`).
- Feedback inmediato (toast o indicador de guardado) y actualización del contador de pendientes en tiempo real.
- Regla de privacidad: `letra_completa` solo se consulta y renderiza dentro de `/admin`.