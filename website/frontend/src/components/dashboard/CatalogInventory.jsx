import { Search, X, Archive, ArchiveRestore, MoreVertical } from 'lucide-react';

export default function CatalogInventory({
  loading,
  products,
  searchQuery,
  onSearchChange,
  showArchived,
  onToggleArchived,
  liveCount,
  archivedCount,
  onToggleArchive,
  onEdit,
  onDeleteRequest,
  onOpenMobileActions,
}) {
  return (
    <div className="space-y-4">
      {/* Catalog Inventory Title on Top */}
      <div>
        <h3 className="font-main text-base uppercase tracking-[0.16em] text-tb-dark">
          Catalog Inventory {loading ? '' : `(${products.length})`}
        </h3>
      </div>

      {/* Search Bar & Live/Archived Toggle Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
        <div className="relative w-full sm:w-80 md:w-96">
          <Search className="w-4 h-4 text-tb-dark/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search name, code, price, category..."
            aria-label="Search inventory by name, code, price, or category"
            className="w-full pl-10 pr-9 py-2.5 bg-tb-white border border-tb-brown/40 text-sm text-tb-dark placeholder:text-tb-dark/45 focus:outline-none focus:border-tb-dark transition-colors shadow-smooth"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-tb-dark/50 hover:text-tb-orange transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Mobile: Active state on left, toggle pushed to right | Desktop: Live [switch] Archived */}
        <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-3 shrink-0">
          {/* Mobile single active state label */}
          <span
            className={`sm:hidden text-xs uppercase tracking-widest font-semibold ${
              showArchived ? 'text-tb-orange' : 'text-tb-dark'
            }`}
          >
            {showArchived
              ? loading
                ? 'Archived'
                : `Archived (${archivedCount})`
              : loading
                ? 'Live'
                : `Live (${liveCount})`}
          </span>

          {/* Desktop left label */}
          <span
            className={`hidden sm:inline text-xs uppercase tracking-widest transition-colors ${
              !showArchived ? 'text-tb-dark font-semibold' : 'text-tb-dark/50'
            }`}
          >
            {loading ? 'Live' : `Live (${liveCount})`}
          </span>

          <button
            type="button"
            role="switch"
            aria-checked={showArchived}
            aria-label="Toggle between live and archived products"
            onClick={onToggleArchived}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center border transition-colors duration-200 focus:outline-none ${
              showArchived
                ? 'bg-tb-orange border-tb-orange'
                : 'bg-tb-dark border-tb-dark'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 bg-tb-white transition-transform duration-200 ${
                showArchived ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>

          {/* Desktop right label */}
          <span
            className={`hidden sm:inline text-xs uppercase tracking-widest transition-colors ${
              showArchived ? 'text-tb-orange font-semibold' : 'text-tb-dark/50'
            }`}
          >
            {loading ? 'Archived' : `Archived (${archivedCount})`}
          </span>
        </div>
      </div>

      {/* Product List */}
      <div className="bg-tb-white border border-tb-brown/30 shadow-smooth divide-y divide-tb-brown/25">
        {loading ? (
          Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              aria-hidden="true"
              className="p-4 sm:p-5 flex items-center justify-between gap-3 sm:gap-4"
            >
              <div className="flex items-center gap-3.5 sm:gap-4 min-w-0 flex-1">
                <div className="w-14 h-20 bg-tb-light animate-pulse shrink-0" />
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="h-5 w-16 bg-tb-light border border-tb-brown/25 animate-pulse" />
                  <div className="h-5 w-40 sm:w-64 max-w-full bg-tb-light animate-pulse" />
                  <div className="h-3.5 w-32 sm:w-48 max-w-full bg-tb-light/80 animate-pulse" />
                </div>
              </div>

              <div className="sm:hidden shrink-0 w-9 h-9 border border-tb-brown/30 bg-tb-light/40 animate-pulse" />

              <div className="hidden sm:flex items-center gap-5 shrink-0">
                <div className="h-3.5 w-16 bg-tb-light animate-pulse" />
                <div className="h-3.5 w-12 bg-tb-light animate-pulse" />
                <div className="h-3.5 w-12 bg-tb-light animate-pulse" />
              </div>
            </div>
          ))
        ) : products.length === 0 ? (
          <div className="p-8 text-center text-sm text-tb-dark/60">
            {searchQuery.trim()
              ? `No ${showArchived ? 'archived' : 'live'} kurtis match "${searchQuery}".`
              : showArchived
                ? 'No archived products yet.'
                : 'No live products in the catalog.'}
          </div>
        ) : (
          products.map((item) => (
            <div
              key={item._id}
              className="p-4 sm:p-5 flex items-center justify-between gap-3 sm:gap-4"
            >
              <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                <img
                  src={item.heroImage}
                  alt={item.name}
                  className={`w-14 h-20 object-cover bg-tb-light shrink-0 ${
                    item.isArchived ? 'opacity-75' : ''
                  }`}
                />
                <div className="space-y-1.5 min-w-0">
                  {/* Tags Row: Code & Archive Status */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-medium tracking-widest px-2 py-0.5 bg-tb-light border border-tb-brown/45 text-tb-dark">
                      #{item.productCode}
                    </span>
                    {item.isArchived && (
                      <span className="text-[10px] uppercase tracking-widest px-2 py-0.5 bg-tb-orange/15 border border-tb-orange/40 text-tb-orange font-medium">
                        Archived
                      </span>
                    )}
                  </div>

                  {/* Product Name */}
                  <h3 className="font-main text-base font-medium text-tb-dark truncate">
                    {item.name}
                  </h3>

                  {/* Metadata */}
                  <p className="text-xs text-tb-dark/65">
                    {item.category} • ₹{item.price} • {1 + (item.otherImages?.length || 0)} photo(s)
                  </p>
                </div>
              </div>

              {/* Mobile: Single Action Trigger Button on Right */}
              <button
                type="button"
                onClick={() => onOpenMobileActions(item)}
                aria-label={`Actions for ${item.name}`}
                className="sm:hidden shrink-0 p-2.5 border border-tb-brown/45 bg-tb-light/40 text-tb-dark hover:border-tb-dark hover:text-tb-orange transition-colors"
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              {/* Desktop: Inline Action Buttons */}
              <div className="hidden sm:flex items-center gap-5 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleArchive(item)}
                  className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-tb-dark/80 hover:text-tb-orange transition-colors"
                >
                  {item.isArchived ? (
                    <>
                      <ArchiveRestore className="w-3.5 h-3.5" />
                      <span>Unarchive</span>
                    </>
                  ) : (
                    <>
                      <Archive className="w-3.5 h-3.5" />
                      <span>Archive</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onEdit(item)}
                  className="text-xs uppercase tracking-widest text-tb-dark hover:text-tb-orange transition-colors"
                >
                  Modify
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteRequest(item)}
                  className="text-xs uppercase tracking-widest text-tb-dark/60 hover:text-tb-orange transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}