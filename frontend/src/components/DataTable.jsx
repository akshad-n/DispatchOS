import { ChevronLeft, ChevronRight } from 'lucide-react';
import { LoadingSpinner } from './LoadingSpinner';

export function DataTable({
  columns,
  data = [],
  loading = false,
  page = 0,
  totalPages = 1,
  totalElements = 0,
  onPageChange,
  emptyMessage = 'No records found.',
}) {
  return (
    <div style={{ width: '100%', overflowX: 'auto' }}>
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          textAlign: 'left',
          fontSize: '0.9rem',
        }}
      >
        <thead>
          <tr style={{ backgroundColor: 'var(--ff-slate-100)', borderBottom: '2px solid var(--ff-slate-200)' }}>
            {columns.map((col) => (
              <th
                key={col.header}
                style={{
                  padding: '0.85rem 1rem',
                  fontWeight: 600,
                  color: 'var(--ff-slate-700)',
                  width: col.width || 'auto',
                }}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={columns.length} style={{ padding: '3rem 1rem', textAlign: 'center' }}>
                <LoadingSpinner label="Loading records..." />
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--ff-slate-500)' }}
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, idx) => (
              <tr
                key={row.id || idx}
                style={{
                  borderBottom: '1px solid var(--ff-slate-200)',
                  backgroundColor: idx % 2 === 0 ? 'var(--ff-white)' : 'var(--ff-slate-50)',
                }}
              >
                {columns.map((col) => (
                  <td key={col.header} style={{ padding: '0.85rem 1rem', verticalAlign: 'middle' }}>
                    {col.render ? col.render(row) : row[col.accessor]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '1rem',
            borderTop: '1px solid var(--ff-slate-200)',
            fontSize: '0.85rem',
            color: 'var(--ff-slate-500)',
          }}
        >
          <span>
            Showing page <strong>{page + 1}</strong> of <strong>{totalPages}</strong> ({totalElements} total items)
          </span>
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            <button
              type="button"
              className="ff-btn ff-btn-outline"
              style={{ padding: '0.35rem 0.65rem' }}
              disabled={page <= 0 || loading}
              onClick={() => onPageChange(page - 1)}
            >
              <ChevronLeft size={16} />
              Previous
            </button>
            <button
              type="button"
              className="ff-btn ff-btn-outline"
              style={{ padding: '0.35rem 0.65rem' }}
              disabled={page >= totalPages - 1 || loading}
              onClick={() => onPageChange(page + 1)}
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
