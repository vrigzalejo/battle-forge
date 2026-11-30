type PaginationProps = {
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
};

export function Pagination({ page, totalPages, total, onPageChange, disabled }: PaginationProps) {
  if (total === 0) return null;

  return (
    <div className="pagination">
      <button
        type="button"
        className="btn secondary btn-icon"
        disabled={disabled || page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Previous
      </button>
      <p className="pagination-status">
        Page {page} of {totalPages} · {total} total
      </p>
      <button
        type="button"
        className="btn secondary btn-icon"
        disabled={disabled || page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </button>
    </div>
  );
}
