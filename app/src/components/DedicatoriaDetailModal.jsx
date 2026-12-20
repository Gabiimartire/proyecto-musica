import { useEffect } from 'react';

export default function DedicatoriaDetailModal({ dedicatoria, onClose }) {
  useEffect(() => {
    if (!dedicatoria) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dedicatoria, onClose]);

  if (!dedicatoria) {
    return null;
  }

  const disparadorTexto = dedicatoria.texto_motivo ?? dedicatoria.disparador_texto ?? null;
  const mensajeTexto = dedicatoria.texto_intencion ?? dedicatoria.mensaje_texto ?? null;
  const correspondenciaTexto = dedicatoria.texto_correspondencia ?? null;
  const notasAnalisis = dedicatoria.observaciones ?? dedicatoria.notas_analisis ?? null;

  const codigos = [
    { label: 'VIN · Vínculo', code: dedicatoria.cod_vinculo, desc: dedicatoria.etiquetas?.vinculo },
    {
      label: 'MOT · Motivo principal',
      code: dedicatoria.cod_motivo_principal,
      desc: dedicatoria.etiquetas?.motivo_principal,
    },
    dedicatoria.cod_motivo_secundario
      ? {
          label: 'MOT · Motivo secundario',
          code: dedicatoria.cod_motivo_secundario,
          desc: dedicatoria.etiquetas?.motivo_secundario,
        }
      : null,
    {
      label: 'INT · Intención principal',
      code: dedicatoria.cod_intencion_principal,
      desc: dedicatoria.etiquetas?.intencion_principal,
    },
    dedicatoria.cod_intencion_secundaria
      ? {
          label: 'INT · Intención secundaria',
          code: dedicatoria.cod_intencion_secundaria,
          desc: dedicatoria.etiquetas?.intencion_secundaria,
        }
      : null,
    {
      label: 'REL · Correspondencia',
      code: dedicatoria.cod_correspondencia,
      desc: dedicatoria.etiquetas?.correspondencia,
    },
    dedicatoria.cod_conocimiento
      ? {
          label: 'Conocimiento',
          code: dedicatoria.cod_conocimiento,
          desc: dedicatoria.etiquetas?.conocimiento,
        }
      : null,
    dedicatoria.cod_profundidad
      ? {
          label: 'Profundidad',
          code: dedicatoria.cod_profundidad,
          desc: dedicatoria.etiquetas?.profundidad,
        }
      : null,
    dedicatoria.cod_decision
      ? {
          label: 'Decisión',
          code: dedicatoria.cod_decision,
          desc: dedicatoria.etiquetas?.decision,
        }
      : null,
  ].filter(Boolean);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-dedicatoria-title"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-neutral-700 bg-neutral-900 shadow-2xl"
      >
        <header className="sticky top-0 flex items-start justify-between gap-4 border-b border-neutral-800 bg-neutral-900/95 px-6 py-4">
          <div className="space-y-1">
            <p className="font-mono text-xs text-neutral-400">
              Dedicatoria #{dedicatoria.id_dedicatoria}
              {dedicatoria.id_encuesta ? ` · Encuesta #${dedicatoria.id_encuesta}` : ''}
            </p>
            <h2 id="modal-dedicatoria-title" className="text-xl font-semibold text-neutral-50">
              {dedicatoria.nombre_cancion ?? 'Sin título'}
            </h2>
            <p className="text-sm text-neutral-300">
              {dedicatoria.artista ?? '—'}
              {dedicatoria.genero_musical ? ` · ${dedicatoria.genero_musical}` : ''}
              {dedicatoria.menciones_calc > 0 ? ` · ${dedicatoria.menciones_calc} menciones` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalle"
            className="rounded-lg border border-neutral-700 bg-neutral-950 px-2.5 py-1 text-xs font-medium text-neutral-300 hover:border-neutral-500 hover:text-neutral-50 transition-colors cursor-pointer"
          >
            Cerrar (Esc)
          </button>
        </header>

        <div className="space-y-6 px-6 py-5">
          <section className="rounded-xl border border-neutral-800 bg-neutral-950/70 p-4 space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Tonalidad y acordes diatónicos (Key)
            </h3>
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center rounded-md border border-sky-700/70 bg-sky-950/50 px-2.5 py-1 font-mono text-sm font-semibold text-sky-200">
                {dedicatoria.key_nombre ?? 'Sin definir'}
              </span>
              <span className="font-mono text-sm text-neutral-200">
                {dedicatoria.acordes_key ?? 'Sin acordes derivados'}
              </span>
            </div>
          </section>

          <section className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Códigos analíticos
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {codigos.map((item) => (
                <div
                  key={item.label}
                  className="rounded-lg border border-neutral-800 bg-neutral-950/60 px-3 py-2"
                >
                  <div className="text-[11px] uppercase tracking-wider text-neutral-400">
                    {item.label}
                  </div>
                  <div className="mt-0.5 flex items-baseline gap-2">
                    <span className="font-mono text-xs font-semibold text-neutral-100">
                      {item.code ?? '—'}
                    </span>
                    {item.desc && item.desc !== item.code && (
                      <span className="text-xs text-neutral-300">{item.desc}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Textos de la dedicatoria y análisis
            </h3>

            <TextBlock title="Disparador / Motivo" content={disparadorTexto} />
            <TextBlock title="Mensaje / Intención" content={mensajeTexto} />
            {correspondenciaTexto && (
              <TextBlock title="Correspondencia con la letra" content={correspondenciaTexto} />
            )}
            <TextBlock title="Notas de análisis" content={notasAnalisis} />
            {dedicatoria.significado_cancion && (
              <TextBlock
                title="Significado de la canción"
                content={dedicatoria.significado_cancion}
              />
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function TextBlock({ title, content }) {
  return (
    <div className="rounded-xl border border-neutral-800 bg-neutral-950/60 p-3.5 space-y-1">
      <h4 className="text-xs font-medium text-neutral-400">{title}</h4>
      <p className="text-sm leading-relaxed text-neutral-100 whitespace-pre-wrap">
        {content?.trim() ? content : <span className="text-neutral-500">Sin registro</span>}
      </p>
    </div>
  );
}
