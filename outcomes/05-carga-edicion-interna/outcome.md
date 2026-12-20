# OUT-05: Gestión interna de Keys y Letras

## Resultado esperado
Vista privada en `app/` para completar rápidamente las tonalidades (`key_nombre`) faltantes en `canciones` y cargar/actualizar el estado y texto de `letras_canciones` sin tocar la base a mano.

## Criterio de verificación (DoD)
- Permite filtrar canciones con `key_nombre IS NULL` o `estado_letra = 'Pendiente'`.
- Permite asignar `key_nombre` desde el catálogo `keys_acordes` y guardar cambios en PostgreSQL.
- Permite editar `idioma`, `estado_letra` (`Pendiente`, `Completa`, `Revisada`), `letra_completa` y `notas_letra` únicamente en esta ruta interna.
- La ruta queda protegida o aislada (no expuesta en el Explorador ni en el Dashboard público).