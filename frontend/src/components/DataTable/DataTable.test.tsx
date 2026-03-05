import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DataTable, ColumnDef } from './DataTable';
import React from 'react';

// Mock Lucide icons to simplify DOM
vi.mock('lucide-react', () => ({
  ChevronLeft: () => <span data-testid="icon-chevron-left" />,
  ChevronRight: () => <span data-testid="icon-chevron-right" />,
  RefreshCw: () => <span data-testid="icon-refresh" />,
  AlertCircle: () => <span data-testid="icon-alert" />,
  ArrowUp: () => <span data-testid="icon-arrow-up" />,
  ArrowDown: () => <span data-testid="icon-arrow-down" />,
  ArrowUpDown: () => <span data-testid="icon-arrow-up-down" />,
}));

interface TestData {
  id: number;
  name: string;
  value: string;
}

const columns: ColumnDef<TestData>[] = [
  { header: 'ID', accessorKey: 'id', sortable: true },
  { header: 'Name', accessorKey: 'name', sortable: true },
  { header: 'Value', accessorKey: 'value' },
];

const mockData: TestData[] = [
  { id: 1, name: 'Item 1', value: 'Value 1' },
  { id: 2, name: 'Item 2', value: 'Value 2' },
];

describe('DataTable', () => {
  it('renders table headers and data correctly', () => {
    render(
      <DataTable
        data={mockData}
        columns={columns}
      />
    );

    expect(screen.getByText('ID')).toBeInTheDocument();
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Value')).toBeInTheDocument();

    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.getByText('Value 1')).toBeInTheDocument();
    expect(screen.getByText('Item 2')).toBeInTheDocument();
    expect(screen.getByText('Value 2')).toBeInTheDocument();
  });

  it('shows loading state when isLoading is true', () => {
    render(<DataTable data={[]} columns={columns} isLoading={true} />);
    expect(screen.getByText('Loading table data...')).toBeInTheDocument();
    expect(screen.getByTestId('icon-refresh')).toBeInTheDocument();
  });

  it('shows empty message when no data is provided', () => {
    render(
      <DataTable
        data={[]}
        columns={columns}
        emptyMessage="No search results."
      />
    );
    expect(screen.getByText('No search results.')).toBeInTheDocument();
    expect(screen.getByTestId('icon-alert')).toBeInTheDocument();
  });

  it('triggers onSort when sortable column header is clicked', () => {
    const handleSort = vi.fn();
    render(
      <DataTable
        data={mockData}
        columns={columns}
        onSort={handleSort}
        sortKey="name"
        sortDirection="asc"
      />
    );

    const nameHeader = screen.getByText('Name').closest('th');
    expect(nameHeader).not.toBeNull();
    
    if (nameHeader) {
        fireEvent.click(nameHeader);
        expect(handleSort).toHaveBeenCalledWith('name');
    }
  });

  it('triggers onRowClick when a row is clicked', () => {
    const handleRowClick = vi.fn();
    render(
      <DataTable
        data={mockData}
        columns={columns}
        onRowClick={handleRowClick}
      />
    );

    const rowItem = screen.getByText('Item 1').closest('tr');
    expect(rowItem).not.toBeNull();

    if (rowItem) {
        fireEvent.click(rowItem);
        expect(handleRowClick).toHaveBeenCalledWith(mockData[0]);
    }
  });

  it('renders pagination controls and triggers events when multi-page', () => {
    const handlePageChange = vi.fn();
    const handleLimitChange = vi.fn();

    render(
      <DataTable
        data={mockData}
        columns={columns}
        page={2}
        totalPages={5}
        totalItems={50}
        limit={10}
        onPageChange={handlePageChange}
        onLimitChange={handleLimitChange}
      />
    );

    expect(screen.getByText(/Page 2 of 5/)).toBeInTheDocument();
    expect(screen.getByText(/Showing/)).toBeInTheDocument();
    
    const prevBtn = screen.getByTestId('icon-chevron-left').parentElement;
    expect(prevBtn).not.toBeDisabled();
    if (prevBtn) fireEvent.click(prevBtn);
    expect(handlePageChange).toHaveBeenCalledWith(1);

    const nextBtn = screen.getByTestId('icon-chevron-right').parentElement;
    expect(nextBtn).not.toBeDisabled();
    if (nextBtn) fireEvent.click(nextBtn);
    expect(handlePageChange).toHaveBeenCalledWith(3);
    
    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: '25' } });
    expect(handleLimitChange).toHaveBeenCalledWith(25);
  });
});
