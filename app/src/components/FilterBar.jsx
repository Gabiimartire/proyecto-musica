export default function FilterBar({ filtros, catalogos, onChange, onReset, disabled }) {
  const hasActiveFilters = Object.values(filtros).some(Boolean);

  return (
    <section
      aria-label="Filtros de dedicatorias"
      className="rounded-xl border border-neutral-800 bg-neutral-900/90 p-4 space-y-3"
    >
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
          Filtros combinables
        </h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="text-xs font-medium text-sky-400 hover:text-sky-300 transition-colors cursor-pointer"
          >
            Limpiar filtros
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        <FilterSelect
          id="filtro-vin"
          label="VIN · Vínculo"
          value={filtros.vinculo}
          disabled={disabled}
          onChange={(v) => onChange('vinculo', v)}
          options={catalogos.vinculos.map((c) => ({
            value: c.codigo,
            label: `${c.codigo} — ${c.etiqueta}`,
          }))}
        />

        <FilterSelect
          id="filtro-mot"
          label="MOT · Motivo"
          value={filtros.motivo}
          disabled={disabled}
          onChange={(v) => onChange('motivo', v)}
          options={catalogos.motivos.map((c) => ({
            value: c.codigo,
            label: `${c.codigo} — ${c.etiqueta}`,
          }))}
        />

        <FilterSelect
          id="filtro-int"
          label="INT · Intención"
          value={filtros.intencion}
          disabled={disabled}
          onChange={(v) => onChange('intencion', v)}
          options={catalogos.intenciones.map((c) => ({
            value: c.codigo,
            label: `${c.codigo} — ${c.etiqueta}`,
          }))}
        />

        <FilterSelect
          id="filtro-rel"
          label="REL · Correspondencia"
          value={filtros.correspondencia}
          disabled={disabled}
          onChange={(v) => onChange('correspondencia', v)}
          options={catalogos.correspondencias.map((c) => ({
            value: c.codigo,
            label: `${c.codigo} — ${c.etiqueta}`,
          }))}
        />

        <FilterSelect
          id="filtro-genero"
          label="Género musical"
          value={filtros.genero_musical}
          disabled={disabled}
          onChange={(v) => onChange('genero_musical', v)}
          options={catalogos.generosMusicales.map((g) => ({
            value: g,
            label: g,
          }))}
        />

        <FilterSelect
          id="filtro-key"
          label="Key · Tonalidad"
          value={filtros.key_nombre}
          disabled={disabled}
          onChange={(v) => onChange('key_nombre', v)}
          options={catalogos.keys.map((k) => ({
            value: k.key_nombre,
            label: k.modo ? `${k.key_nombre} (${k.modo})` : k.key_nombre,
          }))}
        />
      </div>
    </section>
  );
}

function FilterSelect({ id, label, value, options, onChange, disabled }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-xs font-medium text-neutral-300">
        {label}
      </label>
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-2.5 py-2 text-sm text-neutral-100 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 disabled:opacity-50"
      >
        <option value="">Todos</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
