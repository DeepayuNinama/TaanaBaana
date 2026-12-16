import { useState } from 'react';
import { Plus, X, Trash2, Eye, Pencil, RotateCcw } from 'lucide-react';

const DEFAULT_SIZE_GUIDE = {
  unit: 'in',
  note: 'All measurements are garment measurements. For a relaxed fit, choose one size up.',
  columns: ['Size', 'Bust', 'Waist', 'Hip', 'Kurti Length'],
  rows: [
    ['XS', '34', '30', '36', '44'],
    ['S', '36', '32', '38', '44'],
    ['M', '38', '34', '40', '45'],
    ['L', '40', '36', '42', '45'],
    ['XL', '42', '38', '44', '46'],
    ['XXL', '44', '40', '46', '46'],
  ],
};

export default function SizeGuideSection({
  isOpen,
  onOpen,
  onClose,
  sizeGuide,
  onSaveSizeGuide,
  saving = false,
}) {
  const initialData =
    sizeGuide && Array.isArray(sizeGuide.columns) && Array.isArray(sizeGuide.rows)
      ? sizeGuide
      : DEFAULT_SIZE_GUIDE;

  const [unit, setUnit] = useState(initialData.unit || 'in');
  const [note, setNote] = useState(initialData.note ?? '');
  const [columns, setColumns] = useState(initialData.columns);
  const [rows, setRows] = useState(initialData.rows);
  const [previewMode, setPreviewMode] = useState(false);

  // Sync local editor state whenever the panel opens with updated saved data
  const handleOpen = () => {
    const source =
      sizeGuide && Array.isArray(sizeGuide.columns) && Array.isArray(sizeGuide.rows)
        ? sizeGuide
        : DEFAULT_SIZE_GUIDE;
    setUnit(source.unit || 'in');
    setNote(source.note ?? '');
    setColumns([...source.columns]);
    setRows(source.rows.map((row) => [...row]));
    setPreviewMode(false);
    onOpen();
  };

  // Column actions
  const handleAddColumn = () => {
    const nextColIndex = columns.length + 1;
    setColumns((prev) => [...prev, `Col ${nextColIndex}`]);
    setRows((prev) => prev.map((row) => [...row, '']));
  };

  const handleColumnChange = (colIndex, value) => {
    setColumns((prev) => prev.map((col, idx) => (idx === colIndex ? value : col)));
  };

  const handleRemoveColumn = (colIndex) => {
    if (columns.length <= 1) return;
    setColumns((prev) => prev.filter((_, idx) => idx !== colIndex));
    setRows((prev) => prev.map((row) => row.filter((_, idx) => idx !== colIndex)));
  };

  // Row actions
  const handleAddRow = () => {
    setRows((prev) => [...prev, Array(columns.length).fill('')]);
  };

  const handleCellChange = (rowIndex, colIndex, value) => {
    setRows((prev) =>
      prev.map((row, rIdx) =>
        rIdx === rowIndex
          ? row.map((cell, cIdx) => (cIdx === colIndex ? value : cell))
          : row
      )
    );
  };

  const handleRemoveRow = (rowIndex) => {
    if (rows.length <= 1) return;
    setRows((prev) => prev.filter((_, idx) => idx !== rowIndex));
  };

  const handleResetDefault = () => {
    setUnit(DEFAULT_SIZE_GUIDE.unit);
    setNote(DEFAULT_SIZE_GUIDE.note);
    setColumns([...DEFAULT_SIZE_GUIDE.columns]);
    setRows(DEFAULT_SIZE_GUIDE.rows.map((r) => [...r]));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const cleanedColumns = columns.map((col, idx) => col.trim() || `Column ${idx + 1}`);
    const cleanedRows = rows.map((row) =>
      cleanedColumns.map((_, cIdx) => (row[cIdx] ?? '').trim())
    );

    onSaveSizeGuide({
      unit,
      note: note.trim(),
      columns: cleanedColumns,
      rows: cleanedRows,
    });
  };

  return (
    <div>
      {!isOpen ? (
        <button
          type="button"
          onClick={handleOpen}
          className="w-full flex items-center justify-between gap-3 bg-tb-white border border-tb-dark hover:bg-tb-dark text-tb-dark hover:text-tb-white px-5 py-4 sm:px-8 sm:py-5 transition-colors duration-300"
        >
          <span className="font-main text-sm sm:text-base uppercase tracking-[0.16em] font-medium">
            Manage Size Guide
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest">
            <Plus className="w-4 h-4" />
            <span>Open</span>
          </span>
        </button>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-tb-white px-4 py-6 border-0 shadow-none sm:p-8 md:p-10 sm:border sm:border-tb-brown/30 sm:shadow-smooth space-y-7"
        >
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-tb-brown/30 pb-4">
            <div>
              <h3 className="font-main text-lg font-medium text-tb-dark">
                Manage Size Guide
              </h3>
              <p className="text-xs text-tb-dark/60 mt-0.5">
                Add columns, rows, and garment measurements to display on product pages
              </p>
            </div>

            <div className="flex items-center gap-4">
              {/* Edit / Preview Mode Toggle */}
              <button
                type="button"
                onClick={() => setPreviewMode((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-tb-brown/50 bg-tb-light/40 hover:border-tb-dark text-xs uppercase tracking-widest text-tb-dark transition-colors"
              >
                {previewMode ? (
                  <>
                    <Pencil className="w-3.5 h-3.5 text-tb-orange" />
                    <span>Edit Grid</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5 text-tb-orange" />
                    <span>Preview</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1 text-xs uppercase tracking-widest text-tb-orange hover:text-tb-dark transition-colors shrink-0"
              >
                <X className="w-3.5 h-3.5" />
                <span>Close</span>
              </button>
            </div>
          </div>

          {/* Unit & Measurement Note Settings */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            <div className="md:col-span-3 space-y-1.5">
              <label className="block text-xs uppercase tracking-[0.14em] text-tb-dark/75">
                Measurement Unit
              </label>
              <div className="grid grid-cols-2 border border-tb-brown/50">
                <button
                  type="button"
                  onClick={() => setUnit('in')}
                  className={`py-2.5 text-xs uppercase tracking-widest font-medium transition-colors ${
                    unit === 'in'
                      ? 'bg-tb-dark text-tb-white'
                      : 'bg-tb-white text-tb-dark hover:bg-tb-light/60'
                  }`}
                >
                  Inches
                </button>
                <button
                  type="button"
                  onClick={() => setUnit('cm')}
                  className={`py-2.5 text-xs uppercase tracking-widest font-medium transition-colors ${
                    unit === 'cm'
                      ? 'bg-tb-dark text-tb-white'
                      : 'bg-tb-white text-tb-dark hover:bg-tb-light/60'
                  }`}
                >
                  CM
                </button>
              </div>
            </div>

            <div className="md:col-span-9 space-y-1.5">
              <label className="block text-xs uppercase tracking-[0.14em] text-tb-dark/75">
                Fit &amp; Measurement Note (Optional)
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g., All measurements are garment measurements in inches."
                className="w-full px-4 py-2.5 bg-tb-light/40 border border-tb-brown/50 text-sm focus:outline-none focus:border-tb-dark transition-colors"
              />
            </div>
          </div>

          {/* Grid Builder OR Customer Preview */}
          {previewMode ? (
            <div className="border border-tb-brown/40 bg-tb-light/30 p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] uppercase tracking-[0.18em] text-tb-orange font-medium">
                  Customer Size Chart Preview ({unit === 'in' ? 'Inches' : 'Centimeters'})
                </span>
                <span className="text-xs text-tb-dark/55">
                  {rows.length} rows × {columns.length} columns
                </span>
              </div>

              <div className="overflow-x-auto border border-tb-brown/35 bg-tb-white">
                <table className="w-full min-w-[480px] text-left border-collapse">
                  <thead>
                    <tr className="bg-tb-dark text-tb-white">
                      {columns.map((col, cIdx) => (
                        <th
                          key={cIdx}
                          className="px-4 py-3 text-xs uppercase tracking-[0.14em] font-medium border-r border-tb-white/15 last:border-r-0"
                        >
                          {col.trim() || `Column ${cIdx + 1}`}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-tb-brown/25">
                    {rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-tb-light/35 transition-colors">
                        {columns.map((_, cIdx) => (
                          <td
                            key={cIdx}
                            className={`px-4 py-3 text-sm border-r border-tb-brown/20 last:border-r-0 ${
                              cIdx === 0
                                ? 'font-medium text-tb-dark bg-tb-light/30'
                                : 'text-tb-dark/80'
                            }`}
                          >
                            {row[cIdx]?.trim() || '—'}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {note.trim() && (
                <p className="text-xs text-tb-dark/70 leading-relaxed">{note}</p>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {/* Grid Controls Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs uppercase tracking-[0.14em] text-tb-dark/75">
                  Size Chart Matrix ({rows.length} Rows × {columns.length} Columns)
                </span>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetDefault}
                    className="inline-flex items-center gap-1.5 px-3 py-2 border border-tb-brown/50 bg-tb-white hover:border-tb-dark text-xs uppercase tracking-widest text-tb-dark/75 hover:text-tb-dark transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Template</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleAddColumn}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-tb-dark bg-tb-white hover:bg-tb-dark text-tb-dark hover:text-tb-white text-xs uppercase tracking-widest transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Column</span>
                  </button>
                </div>
              </div>

              {/* Editable Spreadsheet Table */}
              <div className="overflow-x-auto border border-tb-brown/45 bg-tb-white">
                <table className="w-full min-w-[560px] border-collapse text-left">
                  <thead>
                    <tr className="bg-tb-light/70 border-b border-tb-brown/45">
                      {columns.map((col, cIdx) => (
                        <th
                          key={cIdx}
                          className="p-2 border-r border-tb-brown/35 min-w-[120px] align-middle"
                        >
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={col}
                              onChange={(e) => handleColumnChange(cIdx, e.target.value)}
                              placeholder={`Header ${cIdx + 1}`}
                              aria-label={`Column ${cIdx + 1} header`}
                              className="w-full px-2.5 py-1.5 bg-tb-white border border-tb-brown/45 text-xs uppercase tracking-wider font-semibold text-tb-dark focus:outline-none focus:border-tb-dark"
                            />
                            {columns.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveColumn(cIdx)}
                                title="Remove column"
                                aria-label={`Remove ${col || `Column ${cIdx + 1}`} column`}
                                className="p-1.5 text-tb-dark/50 hover:text-tb-orange transition-colors shrink-0"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </th>
                      ))}
                      <th className="w-11 p-2 text-center text-[10px] uppercase tracking-widest text-tb-dark/50">
                        Row
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-tb-brown/30">
                    {rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-tb-light/25 transition-colors">
                        {columns.map((col, cIdx) => (
                          <td
                            key={cIdx}
                            className={`p-2 border-r border-tb-brown/25 ${
                              cIdx === 0 ? 'bg-tb-light/25' : ''
                            }`}
                          >
                            <input
                              type="text"
                              value={row[cIdx] ?? ''}
                              onChange={(e) =>
                                handleCellChange(rIdx, cIdx, e.target.value)
                              }
                              placeholder={cIdx === 0 ? 'e.g. M' : '00'}
                              aria-label={`Row ${rIdx + 1}, ${col || `Column ${cIdx + 1}`}`}
                              className={`w-full px-2.5 py-2 bg-transparent border border-transparent hover:border-tb-brown/40 focus:bg-tb-white focus:border-tb-dark text-sm focus:outline-none transition-colors ${
                                cIdx === 0 ? 'font-medium text-tb-dark' : 'text-tb-dark/85'
                              }`}
                            />
                          </td>
                        ))}

                        <td className="p-2 text-center">
                          <button
                            type="button"
                            disabled={rows.length <= 1}
                            onClick={() => handleRemoveRow(rIdx)}
                            title="Delete row"
                            aria-label={`Delete row ${rIdx + 1}`}
                            className="p-1.5 text-tb-dark/45 hover:text-tb-orange disabled:opacity-25 disabled:pointer-events-none transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Add Row Trigger */}
              <div className="flex justify-start">
                <button
                  type="button"
                  onClick={handleAddRow}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-tb-dark bg-tb-white hover:bg-tb-dark text-tb-dark hover:text-tb-white text-xs uppercase tracking-widest transition-colors duration-300"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Row</span>
                </button>
              </div>
            </div>
          )}

          {/* Save Button */}
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-tb-dark hover:bg-tb-orange text-tb-white py-4 text-xs uppercase tracking-[0.18em] font-medium transition-colors duration-300 disabled:opacity-50"
          >
            {saving ? 'Saving Size Guide...' : 'Save Size Guide'}
          </button>
        </form>
      )}
    </div>
  );
}