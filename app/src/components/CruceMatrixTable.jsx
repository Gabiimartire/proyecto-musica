function formatPercent(value) {
  return `${Number(value ?? 0).toFixed(1)}%`;
}

function getCellIntensityClass(count, maxCount) {
  if (!count || !maxCount) return '';
  const ratio = count / maxCount;
  if (ratio >= 0.75) return 'bg-sky-500/30';
  if (ratio >= 0.45) return 'bg-sky-500/20';
  if (ratio >= 0.2) return 'bg-sky-500/10';
  return 'bg-sky-500/5';
}

function CruceMatrixTable({
  title,
  subtitle,
  rowHeaderLabel = 'Categoría',
  rows = [],
  rowCodeKey,
  rowLabelKey,
  colCodeKey,
  colLabelKey,
}) {
  const safeRows = Array.isArray(rows) ? rows : [];

  const rowMap = new Map();
  const colMap = new Map();
  const cellCounts = new Map();

  for (const item of safeRows) {
    const rCode = item?.[rowCodeKey];
    const cCode = item?.[colCodeKey];
    if (rCode == null || cCode == null) continue;

    const rKey = String(rCode);
    const cKey = String(cCode);

    if (!rowMap.has(rKey)) {
      rowMap.set(rKey, {
        code: rKey,
        label: item?.[rowLabelKey] ?? rKey,
      });
    }

    if (!colMap.has(cKey)) {
      colMap.set(cKey, {
        code: cKey,
        label: item?.[colLabelKey] ?? cKey,
      });
    }

    const count = Number(item?.conteo ?? 0);
    const cellKey = `${rKey}::${cKey}`;
    cellCounts.set(cellKey, (cellCounts.get(cellKey) ?? 0) + count);
  }

  const rowHeaders = Array.from(rowMap.values()).sort((a, b) =>
    a.code.localeCompare(b.code)
  );
  const colHeaders = Array.from(colMap.values()).sort((a, b) =>
    a.code.localeCompare(b.code)
  );

  const rowTotals = new Map();
  const colTotals = new Map();
  let grandTotal = 0;
  let maxCellCount = 0;

  for (const r of rowHeaders) {
    let rSum = 0;
    for (const c of colHeaders) {
      const count = cellCounts.get(`${r.code}::${c.code}`) ?? 0;
      rSum += count;
      colTotals.set(c.code, (colTotals.get(c.code) ?? 0) + count);
      if (count > maxCellCount) maxCellCount = count;
    }
    rowTotals.set(r.code, rSum);
    grandTotal += rSum;
  }

  return (
    <article className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4 sm:p-5 space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between border-b border-neutral-800 pb-3">
        <div className="space-y-0.5">
          <h3 className="text-base font-semibold text-neutral-50">{title}</h3>
          {subtitle && <p className="text-xs text-neutral-400">{subtitle}</p>}
        </div>
        <span className="self-start rounded-md border border-neutral-700 bg-neutral-950 px-2.5 py-1 text-xs font-mono font-medium text-neutral-200">
          n = {grandTotal}
        </span>
      </div>

      {rowHeaders.length === 0 || colHeaders.length === 0 ? (
        <p className="py-6 text-center text-xs text-neutral-400">
          Sin datos registrados para este cruce.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-neutral-800">
          <table className="min-w-full border-collapse text-left text-xs">
            <thead className="bg-neutral-950 text-neutral-200 border-b border-neutral-800">
              <tr>
                <th
                  scope="col"
                  className="px-3.5 py-3 font-semibold text-neutral-100 whitespace-nowrap"
                >
                  {rowHeaderLabel}
                </th>
                {colHeaders.map((col) => (
                  <th
                    key={col.code}
                    scope="col"
                    className="px-3.5 py-3 text-right font-semibold text-neutral-100"
                    title={`${col.code} · ${col.label}`}
                  >
                    <div className="font-mono text-xs text-sky-300">
                      {col.code}
                    </div>
                    <div className="font-normal text-[11px] text-neutral-300 max-w-[140px] ml-auto truncate">
                      {col.label}
                    </div>
                  </th>
                ))}
                <th
                  scope="col"
                  className="px-3.5 py-3 text-right font-semibold text-neutral-100 border-l border-neutral-800 whitespace-nowrap"
                >
                  Total fila
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-neutral-800 bg-neutral-900/40">
              {rowHeaders.map((row) => {
                const rowTotal = rowTotals.get(row.code) ?? 0;

                return (
                  <tr
                    key={row.code}
                    className="hover:bg-neutral-800/50 transition-colors"
                  >
                    <th
                      scope="row"
                      className="px-3.5 py-2.5 font-medium text-neutral-100 whitespace-nowrap"
                      title={`${row.code} · ${row.label}`}
                    >
                      <span className="mr-2 rounded bg-neutral-800 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-neutral-200">
                        {row.code}
                      </span>
                      <span className="text-neutral-100">{row.label}</span>
                    </th>

                    {colHeaders.map((col) => {
                      const count =
                        cellCounts.get(`${row.code}::${col.code}`) ?? 0;
                      const pct = rowTotal > 0 ? (count / rowTotal) * 100 : 0;
                      const intensityClass = getCellIntensityClass(
                        count,
                        maxCellCount
                      );

                      return (
                        <td
                          key={`${row.code}-${col.code}`}
                          className={`px-3.5 py-2.5 text-right font-mono tabular-nums ${intensityClass}`}
                        >
                          {count > 0 ? (
                            <div className="flex flex-col items-end">
                              <span className="font-semibold text-neutral-50">
                                {count}
                              </span>
                              <span className="text-[11px] text-neutral-300">
                                {formatPercent(pct)}
                              </span>
                            </div>
                          ) : (
                            <span className="text-neutral-600">0</span>
                          )}
                        </td>
                      );
                    })}

                    <td className="px-3.5 py-2.5 text-right font-mono tabular-nums border-l border-neutral-800 bg-neutral-950/40">
                      <div className="flex flex-col items-end">
                        <span className="font-semibold text-neutral-50">
                          {rowTotal}
                        </span>
                        <span className="text-[11px] text-neutral-400">
                          {rowTotal > 0 ? '100.0%' : '0.0%'}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>

            <tfoot className="border-t-2 border-neutral-700 bg-neutral-950/90 font-mono tabular-nums">
              <tr>
                <th
                  scope="row"
                  className="px-3.5 py-3 font-sans font-semibold text-neutral-100 whitespace-nowrap"
                >
                  Total columna
                </th>
                {colHeaders.map((col) => {
                  const colTotal = colTotals.get(col.code) ?? 0;
                  const colPct =
                    grandTotal > 0 ? (colTotal / grandTotal) * 100 : 0;

                  return (
                    <td
                      key={`total-${col.code}`}
                      className="px-3.5 py-3 text-right"
                    >
                      <div className="flex flex-col items-end">
                        <span className="font-semibold text-neutral-50">
                          {colTotal}
                        </span>
                        <span className="text-[11px] text-neutral-400">
                          {formatPercent(colPct)}
                        </span>
                      </div>
                    </td>
                  );
                })}
                <td className="px-3.5 py-3 text-right border-l border-neutral-800">
                  <div className="flex flex-col items-end">
                    <span className="font-semibold text-emerald-400">
                      {grandTotal}
                    </span>
                    <span className="text-[11px] text-neutral-400">
                      {grandTotal > 0 ? '100.0%' : '0.0%'}
                    </span>
                  </div>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </article>
  );
}

export default CruceMatrixTable;
