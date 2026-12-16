import { X, Archive, ArchiveRestore, Pencil, Trash2, AlertTriangle } from 'lucide-react';

export default function DashboardModals({
  actionMenuProduct,
  onCloseActionMenu,
  onToggleArchive,
  onEdit,
  onDeleteRequest,
  deleteConfirmProduct,
  deleting,
  onCloseDeleteModal,
  onConfirmDelete,
}) {
  return (
    <>
      {/* Mobile Action Selection Popup */}
      {actionMenuProduct && (
        <div
          className="fixed inset-0 z-50 bg-tb-black/50 flex items-end sm:items-center justify-center p-4"
          onClick={onCloseActionMenu}
        >
          <div
            className="w-full max-w-sm bg-tb-white border border-tb-dark p-5 space-y-4 shadow-smooth"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-tb-brown/30 pb-3">
              <div className="min-w-0">
                <span className="text-[11px] font-medium tracking-widest text-tb-orange">
                  #{actionMenuProduct.productCode}
                </span>
                <h4 className="font-main text-base font-medium text-tb-dark truncate">
                  {actionMenuProduct.name}
                </h4>
              </div>
              <button
                type="button"
                onClick={onCloseActionMenu}
                aria-label="Close actions popup"
                className="p-1 text-tb-dark/60 hover:text-tb-orange"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => onToggleArchive(actionMenuProduct)}
                className="w-full flex items-center gap-3 px-4 py-3 border border-tb-brown/45 bg-tb-white hover:border-tb-dark text-left text-xs uppercase tracking-widest text-tb-dark transition-colors"
              >
                {actionMenuProduct.isArchived ? (
                  <>
                    <ArchiveRestore className="w-4 h-4 text-tb-orange shrink-0" />
                    <span>Unarchive Product</span>
                  </>
                ) : (
                  <>
                    <Archive className="w-4 h-4 text-tb-dark/75 shrink-0" />
                    <span>Archive Product</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onEdit(actionMenuProduct)}
                className="w-full flex items-center gap-3 px-4 py-3 border border-tb-brown/45 bg-tb-white hover:border-tb-dark text-left text-xs uppercase tracking-widest text-tb-dark transition-colors"
              >
                <Pencil className="w-4 h-4 text-tb-dark/75 shrink-0" />
                <span>Modify Product</span>
              </button>

              <button
                type="button"
                onClick={() => onDeleteRequest(actionMenuProduct)}
                className="w-full flex items-center gap-3 px-4 py-3 border border-tb-orange/50 bg-tb-orange/5 hover:bg-tb-orange hover:text-tb-white text-left text-xs uppercase tracking-widest text-tb-orange transition-colors"
              >
                <Trash2 className="w-4 h-4 shrink-0" />
                <span>Delete Product</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Warning Popup */}
      {deleteConfirmProduct && (
        <div
          className="fixed inset-0 z-50 bg-tb-black/50 flex items-center justify-center p-4"
          onClick={() => !deleting && onCloseDeleteModal()}
        >
          <div
            className="w-full max-w-md bg-tb-white border border-tb-dark p-6 space-y-5 shadow-smooth"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="p-2 bg-tb-orange/15 text-tb-orange shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1.5">
                <h4 className="font-main text-base font-medium text-tb-dark">
                  Delete Kurti Permanently?
                </h4>
                <p className="text-xs text-tb-dark/75 leading-relaxed">
                  Are you sure you want to delete{' '}
                  <span className="font-medium text-tb-dark">
                    "{deleteConfirmProduct.name}"
                  </span>{' '}
                  (#{deleteConfirmProduct.productCode})? This cannot be undone. If you only want
                  to hide it from customers, use{' '}
                  <span className="font-medium text-tb-dark">Archive</span> instead.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-tb-brown/25">
              <button
                type="button"
                disabled={deleting}
                onClick={onCloseDeleteModal}
                className="px-4 py-2.5 border border-tb-brown/50 bg-tb-white hover:border-tb-dark text-xs uppercase tracking-widest text-tb-dark transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={onConfirmDelete}
                className="px-5 py-2.5 bg-tb-orange hover:bg-tb-dark text-tb-white text-xs uppercase tracking-widest font-medium transition-colors disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}