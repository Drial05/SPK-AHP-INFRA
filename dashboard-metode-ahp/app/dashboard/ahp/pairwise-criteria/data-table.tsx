"use client";

import * as React from "react";
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CirclePlus, Columns2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Criteria } from "@/types";
// import { PairwiseComparison } from "./pairwise-comparison";
import { PairwiseComparison } from "./pairwise-comparison";
// import { PairwiseComparison } from "./pairwiseComparisonDialog";

interface DataTableProps<TData> {
  columns: ColumnDef<TData>[];
  data: TData[];
  //   total: number;
  //   page: number;
  //   limit: number;
  //   onPageChange: (page: number) => void;
}

export function DataTable<TData>({
  columns,
  data,
}: //   total,
//   page,
//   limit,
//   onPageChange,
DataTableProps<TData>) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [modalAdd, setModalAdd] = React.useState(false);
  const [criteria, setCriteria] = React.useState<Criteria[]>([]);
  const [loading, setLoading] = React.useState(true);

  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  );

  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});

  const [pagination, setPagination] = React.useState({
    pageIndex: 0,
    pageSize: 10,
  });
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      pagination,
    },
    getPaginationRowModel: getPaginationRowModel(),
    onPaginationChange: setPagination,
    manualPagination: false,
  });

  // fetch criteria dari api
  React.useEffect(() => {
    const fetchCriteria = async () => {
      try {
        const res = await fetch("http://localhost:3000/api/ahp/criteria");
        const data = await res.json();

        const arr: Criteria[] = Array.isArray(data.data) ? data.data : [];
        setCriteria(arr);
      } catch (err) {
        console.error("Gagal fetch criteria", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCriteria();
  }, []);

  const handleSubmit = async (
    comparisons: { criterion1: number; criterion2: number; value: number }[]
  ) => {
    const seen = new Set();

    const filtered = comparisons.filter((c) => {
      const key =
        c.criterion1 < c.criterion2
          ? `${c.criterion1}-${c.criterion2}`
          : `${c.criterion2}-${c.criterion1}`;

      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    // mapping sesuai format backend
    const payload = {
      n: criteria.length,
      entries: filtered.map((c) => ({
        criterionId1: c.criterion1,
        criterionId2: c.criterion2,
        value: c.value,
      })),
    };

    console.log("Hasil Pairwise:", payload);

    await fetch("http://localhost:3000/api/ahp/pairwise/criteria", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  };

  return (
    <div className="rounded-md border px-4">
      <div className="flex items-center py-4 gap-4">
        <Input
          placeholder="Filter name..."
          value={
            (table.getColumn("criteria")?.getFilterValue() as string) ?? ""
          }
          onChange={(event) =>
            table.getColumn("criteria")?.setFilterValue(event.target.value)
          }
          className="max-w-sm"
        />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="ml-left">
              <Columns2 /> Columns
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {table
              .getAllColumns()
              .filter((column) => column.getCanHide())
              .map((column) => {
                return (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    className="capitalize"
                    checked={column.getIsVisible()}
                    onCheckedChange={(value) =>
                      column.toggleVisibility(!!value)
                    }
                  >
                    {column.id}
                  </DropdownMenuCheckboxItem>
                );
              })}
          </DropdownMenuContent>
        </DropdownMenu>
        {criteria.length > 1 && (
          <PairwiseComparison criteria={criteria} onSubmit={handleSubmit} />
        )}
      </div>
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                return (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                );
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() && "selected"}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-24 text-center">
                No results.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
