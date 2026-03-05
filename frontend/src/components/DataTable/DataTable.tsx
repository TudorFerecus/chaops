import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  AlertCircle,
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
} from 'lucide-react';

export interface ColumnDef<T> {
  header: string;
  accessorKey?: keyof T | string;
  cell?: (row: T) => React.ReactNode;
  sortable?: boolean;
  align?: 'left' | 'center' | 'right';
}

interface DataTableProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  isLoading?: boolean;

  // Pagination
  page?: number;
  totalPages?: number;
  totalItems?: number;
  limit?: number;
  onPageChange?: (page: number) => void;
  onLimitChange?: (limit: number) => void;
  limitOptions?: number[];

  // Sorting
  sortKey?: string;
  sortDirection?: 'asc' | 'desc';
  onSort?: (key: string) => void;

  // Actions
  onRowClick?: (row: T) => void;
  emptyMessage?: string;
}

export function DataTable<T extends { id?: string | number }>({
  data,
  columns,
  isLoading = false,
  page = 1,
  totalPages = 1,
  totalItems = 0,
  limit = 10,
  onPageChange,
  onLimitChange,
  limitOptions = [5, 10, 25, 50],
  sortKey,
  sortDirection,
  onSort,
  onRowClick,
  emptyMessage = 'No data available.',
}: DataTableProps<T>) {
  const handleSortClick = (col: ColumnDef<T>) => {
    if (!col.sortable || !onSort || !col.accessorKey) return;
    onSort(col.accessorKey as string);
  };

  return (
    <div className="bg-navy-900 border border-white/10 rounded-2xl shadow-xl overflow-hidden flex flex-col w-full">
      <div className="overflow-x-auto w-full">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="border-b border-white/10 bg-black/20 text-xs uppercase tracking-wider text-gray-500 font-semibold">
              {columns.map((col, idx) => (
                <th
                  key={idx}
                  className={`px-6 py-4 ${col.sortable ? 'cursor-pointer hover:bg-white/5 transition-colors group select-none' : ''} ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'}`}
                  onClick={() => handleSortClick(col)}
                >
                  <div
                    className={`flex items-center gap-2 ${col.align === 'right' ? 'justify-end' : col.align === 'center' ? 'justify-center' : 'justify-start'}`}
                  >
                    {col.header}
                    {col.sortable && (
                      <span className="text-gray-600 group-hover:text-gray-400 flex items-center">
                        {sortKey === col.accessorKey ? (
                          sortDirection === 'desc' ? (
                            <ArrowDown size={14} className="text-indigo-400" />
                          ) : (
                            <ArrowUp size={14} className="text-indigo-400" />
                          )
                        ) : (
                          <ArrowUpDown
                            size={14}
                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                          />
                        )}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {isLoading ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-6 py-12 text-center text-gray-500"
                >
                  <div className="flex flex-col items-center justify-center gap-3">
                    <RefreshCw
                      size={24}
                      className="animate-spin text-indigo-400/50"
                    />
                    <p>Loading table data...</p>
                  </div>
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-6 py-12 text-center text-gray-500"
                >
                  <div className="flex flex-col items-center justify-center gap-3">
                    <AlertCircle size={24} className="text-gray-600" />
                    <p>{emptyMessage}</p>
                  </div>
                </td>
              </tr>
            ) : (
              data.map((row, rowIndex) => (
                <tr
                  key={row.id || rowIndex}
                  onClick={() => onRowClick && onRowClick(row)}
                  className={`transition-colors ${onRowClick ? 'cursor-pointer hover:bg-white/[0.02] group' : 'hover:bg-white/[0.01]'}`}
                >
                  {columns.map((col, colIndex) => (
                    <td
                      key={colIndex}
                      className={`px-6 py-4 ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'}`}
                    >
                      {col.cell
                        ? col.cell(row)
                        : col.accessorKey
                          ? String(row[col.accessorKey as keyof T] || '')
                          : ''}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      {!isLoading && data.length > 0 && onPageChange && (
        <div className="border-t border-white/10 bg-black/20 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-sm text-gray-400">
            {onLimitChange && (
              <div className="flex items-center gap-2">
                <span>Rows per page:</span>
                <select
                  value={limit}
                  onChange={(e) => onLimitChange(Number(e.target.value))}
                  className="bg-navy-950 border border-white/10 rounded-md px-2 py-1 text-white outline-none focus:border-indigo-500/50 transition-colors cursor-pointer"
                >
                  {limitOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <span className="hidden sm:inline-block w-px h-4 bg-white/10" />
            <div>
              Showing{' '}
              <span className="text-white font-medium">
                {(page - 1) * limit + 1}
              </span>{' '}
              to{' '}
              <span className="text-white font-medium">
                {Math.min(page * limit, totalItems)}
              </span>{' '}
              of <span className="text-white font-medium">{totalItems}</span>{' '}
              results
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onPageChange(Math.max(1, page - 1))}
              disabled={page === 1}
              className="p-2 rounded-lg bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-white/5 transition-colors cursor-pointer"
            >
              <ChevronLeft size={16} />
            </button>
            <div className="text-sm text-gray-400 font-medium px-4">
              Page {page} of {totalPages}
            </div>
            <button
              onClick={() => onPageChange(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
              className="p-2 rounded-lg bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-white/5 transition-colors cursor-pointer"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
