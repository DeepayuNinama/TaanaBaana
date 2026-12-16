export default function DashboardHeader({ statusBanner, onDismissBanner, onLogout }) {
  return (
    <>
      {/* Top Bar */}
      <div className="flex flex-wrap justify-between items-end gap-4 border-b border-tb-brown/35 pb-6">
        <div className="space-y-1">
          <h2 className="font-bold">Kurti Catalog</h2>
          <p className="text-xs text-tb-dark/60">taanabaana.dev@gmail.com</p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="text-xs uppercase tracking-widest text-tb-dark/70 hover:text-tb-orange transition-colors"
        >
          Logout
        </button>
      </div>

      {/* Dismissible Status Banner */}
      {statusBanner && (
        <div className="p-4 bg-tb-white border border-tb-dark text-sm text-tb-dark flex justify-between items-center shadow-smooth">
          <span>{statusBanner}</span>
          <button
            type="button"
            onClick={onDismissBanner}
            className="text-xs uppercase tracking-widest text-tb-orange ml-4 shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}
    </>
  );
}