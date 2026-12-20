export default function DedicatoriasTable({
  dedicatorias,
  selectedId = null,
  onSelectDedicatoria,
}) {
  if (dedicatorias.length === 0) {
    return (
      <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-10 text-center">
        <p className="text-sm text-neutral-300">
          No hay dedicatorias que coincidan con los filtros seleccionados.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-neutral-800 bg-neutral-900/70">
      <table className="min-w-full divide-y divide-neutral-800 text-left text-sm">
        <thead className="bg-neutral-900 text-xs uppercase tracking-wider text-neutral-400">
          <tr>
            <th scope="col" className="px-4 py-3 font-semibold">
              #
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Canción / Artista
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Género
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Key
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              VIN
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              MOT
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              INT
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              REL
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-800/80">
          {dedicatorias.map((row) => {
            const isSelected = selectedId === row.id_dedicatoria;
            const clickable = typeof onSelectDedicatoria === 'function';

            return (
              <tr
                key={row.id_dedicatoria}
                onClick={clickable ? () => onSelectDedicatoria(row) : undefined}
                className={[
                  'transition-colors',
                  clickable ? 'cursor-pointer hover:bg-neutral-800/70' : 'hover:bg-neutral-800/40',
                  isSelected ? 'bg-sky-950/50' : '',
                ].join(' ')}
              >
                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-neutral-400">
                  {row.id_dedicatoria}
                </td>
                <td className="px-4 py-3">
                  <div className="font-medium text-neutral-100">
                    {row.nombre_cancion ?? '—'}
                  </div>
                  <div className="text-xs text-neutral-400">
                    {row.artista ?? '—'}
                    {row.menciones_calc > 1 && (
                      <span className="ml-2 inline-flex items-center rounded bg-neutral-800 px-1.5 py-0.5 font-mono text-[11px] text-neutral-300">
                        {row.menciones_calc} menciones
                      </span>
                    )}
                  </div>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-neutral-300">
                  {row.genero_musical ?? '—'}
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  {row.key_nombre ? (
                    <span className="inline-flex items-center rounded-md border border-neutral-700 bg-neutral-950 px-2 py-0.5 font-mono text-xs text-neutral-100">
                      {row.key_nombre}
                    </span>
                  ) : (
                    <span className="text-neutral-500">—</span>
                  )}
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <CodeBadge code={row.cod_vinculo} title={row.etiquetas?.vinculo} />
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    <CodeBadge
                      code={row.cod_motivo_principal}
                      title={row.etiquetas?.motivo_principal}
                    />
                    {row.cod_motivo_secundario && (
                      <CodeBadge
                        code={row.cod_motivo_secundario}
                        title={row.etiquetas?.motivo_secundario}
                        secondary
                      />
                    )}
                  </div>
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    <CodeBadge
                      code={row.cod_intencion_principal}
                      title={row.etiquetas?.intencion_principal}
                    />
                    {row.cod_intencion_secundaria && (
                      <CodeBadge
                        code={row.cod_intencion_secundaria}
                        title={row.etiquetas?.intencion_secundaria}
                        secondary
                      />
                    )}
                  </div>
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <CodeBadge
                    code={row.cod_correspondencia}
                    title={row.etiquetas?.correspondencia}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function CodeBadge({ code, title, secondary = false }) {
  if (!code) {
    return <span className="text-neutral-500">—</span>;
  }

  return (
    <span
      title={title ?? code}
      className={[
        'inline-flex items-center rounded px-2 py-0.5 font-mono text-xs font-medium',
        secondary
          ? 'border border-neutral-700 bg-neutral-950 text-neutral-400'
          : 'border border-neutral-700 bg-neutral-800 text-neutral-100',
      ].join(' ')}
    >
      {code}
    </span>
  );
}
