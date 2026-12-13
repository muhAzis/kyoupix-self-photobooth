"use client";

import React, { useState, useEffect, useCallback, useTransition } from "react";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Field, FieldLabel } from "@/components/ui/field";
import { Button, T_Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { FilterSearch, FilterSelect } from "./FilterInputs";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export type T_Filter =
  | {
    name: string;
    type: "search";
    defaultValue?: string;
    placeholder?: string;
    className?: string;
  }
  | {
    name: string;
    type: "select";
    defaultValue?: string | null;
    placeholder?: string;
    options?: { label: string; value: string | null }[];
    className?: string;
  };

export interface T_FetcherParams {
  page: number;
  pageSize: number;
  search?: string;
  filters: Record<string, any>;
}

export interface T_FetcherResult<T = any> {
  data: T[];
  totalData: number;
  totalPages: number;
}

export type T_TableData<T = any> = {
  name: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  filters?: T_Filter[];
  actionButtons?: T_Button[];
  defaultLabels?: string[];
  alignments?: Record<number, "left" | "center" | "right">;
  numbering?: boolean;
  labelStyle?: "lowercase" | "uppercase" | "capitalize";
  defaultRowsPerPage?: "10" | "25" | "50" | "100";
  // Parent hanya mengirim fetcher function
  fetcher: (params: T_FetcherParams) => Promise<T_FetcherResult<T>>;
};

export default function TableData<T extends Record<string, any>>({
  name,
  title,
  description,
  filters = [],
  actionButtons,
  defaultLabels = [],
  alignments,
  numbering = true,
  labelStyle = "capitalize",
  defaultRowsPerPage = "10",
  fetcher,
}: T_TableData<T>) {
  // --- INTERNAL STATES ---
  const [labels, setLabels] = useState<string[]>([]);
  const [page, setPage] = useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = useState<"10" | "25" | "50" | "100">(defaultRowsPerPage);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeFilters, setActiveFilters] = useState<Record<string, any>>({});

  const [isPending, startTransition] = useTransition();

  // 1. Integrasi TanStack Query useQuery
  const { data: queryResponse, isFetching, isError } = useQuery({
    queryKey: [name, page, rowsPerPage, searchQuery, activeFilters],
    queryFn: async () => {
      try {
        const res = await fetcher({
          page,
          pageSize: Number(rowsPerPage),
          search: searchQuery,
          filters: activeFilters,
        });

        if (res.data.length > 0 && labels.length === 0) {
          setLabels(Object.keys(res.data[0]));
        }

        return res;
      } catch (error) {
        console.error({ error });
        throw new Error(`${name} Table Data Error: ${error}`);
      }
    },
    placeholderData: keepPreviousData, // Menahan data halaman lama selama memuat data baru
  });

  const dataList = queryResponse?.data ?? [];
  // const labels = dataList.length > 0 ? Object.keys(dataList[0]) : [];
  const totalData = queryResponse?.totalData ?? 0;
  const totalPages = queryResponse?.totalPages ?? 1;

  // Handler jika filter berubah: otomatis reset ke page 1
  const handleFilterChange = (name: string, val: any) => {
    setActiveFilters((prev) => {
      const next = { ...prev, [name]: val === "ALL" || val === "" ? undefined : val };
      if (next[name] === undefined) delete next[name];
      return next;
    });
    setPage(1);
  };

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    setPage(1);
  };

  // Kalkulasi data numbering
  const dataRender = numbering
    ? dataList.map((data, idx) => ({
      no: (
        <span className="w-full text-center">
          {(page - 1) * Number(rowsPerPage) + (idx + 1)}
        </span>
      ),
      ...data,
    }))
    : dataList;

  // if (dataRender?.length === 0 && !isLoading) return (
  //   <p className="admin-soft-gradient w-full my-10 py-10 text-center text-xl text-muted-foreground font-semibold rounded-3xl border border-border shadow-soft">
  //     Data is empty
  //   </p>
  // );

  // if (dataRender?.length === 0 && isLoading) return (
  //   <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
  //     <Table>
  //       <TableHeader>
  //         <TableRow>
  //           {Array.from({ length: labels?.length ?? 5 }).map((_, idx) => (
  //             <TableHead key={`table-data-head-${idx}`}>
  //               <div className="skeleton w-full h-6! rounded-full" />
  //             </TableHead>
  //           ))}
  //         </TableRow>
  //       </TableHeader>

  //       <TableBody>
  //         {Array.from({ length: 5 }).map((_, idx) => (
  //           <TableRow key={`table-data-body-${idx}`}>
  //             {Array.from({ length: labels?.length ?? 5 }).map((_, idx) => (
  //               <TableCell key={`table-data-body-col-${idx}`}>
  //                 <div className="skeleton w-full h-6! rounded-full" />
  //               </TableCell>
  //             ))}
  //           </TableRow>
  //         ))}
  //       </TableBody>
  //     </Table>
  //   </div>
  // );

  return (
    <div className="flex flex-col max-w-full gap-4">
      {/* HEADER & FILTERS */}
      <div className="flex flex-wrap w-full gap-4 items-center justify-between">
        {title || description
        ? <div>
            {title ? <p className="text-xl font-bold">{title}</p> : null}
            {description ? <p className="text-muted-foreground text-sm">{description}</p> : null}
          </div>
        : null}
        <div className="flex flex-wrap flex-1 gap-4 items-center justify-end">
          {filters.map((filter, idx) => {
            if (filter.type === "search") {
              return (
                <FilterSearch
                  key={`filter-${filter.name}-${idx}`}
                  name={filter.name}
                  defaultValue={filter.defaultValue}
                  placeholder={filter.placeholder}
                  onChange={(e: any) => handleSearchChange(e.target.value)}
                  className={filter.className}
                />
              );
            }
            if (filter.type === "select") {
              return (
                <FilterSelect
                  key={`filter-${filter.name}-${idx}`}
                  name={filter.name}
                  defaultValue={filter.defaultValue}
                  placeholder={filter.placeholder}
                  options={filter.options ?? []}
                  onChange={(val: any) => handleFilterChange(filter.name, val)}
                  className={filter.className}
                />
              );
            }
            return null;
          })}
          {actionButtons?.map((btn, idx) => (
            <Button key={`action-btn-${idx}`} size="lg" {...btn} />
          ))}
        </div>
      </div>

      {/* TABLE BODY */}
      <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-soft relative">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              {numbering
                ? <TableHead
                  key={`th-numbering`}
                  className={cn(
                    "p-4 text-muted-foreground font-semibold",
                    labelStyle,
                    // alignments?.[0] && `text-${alignments[0]}`
                  )}
                >
                  No
                </TableHead>
                : null}
              {(labels.length > 0 ? labels : defaultLabels).map((label, idx) => (
                <TableHead
                  key={`th-${label}-${idx}`}
                  className={cn(
                    "p-4 text-muted-foreground font-semibold",
                    labelStyle,
                    alignments?.[idx] && `text-${alignments[idx]}`
                  )}
                >
                  {label.replaceAll("_", " ")}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {dataRender.length > 0
              ? dataRender.map((row, rowIdx) => (
                <TableRow key={`row-${rowIdx}`} className="border-border/50 hover:bg-muted/30">
                  {Object.values(row).map((val: any, colIdx) => (
                    <TableCell
                      key={`col-${rowIdx}-${colIdx}`}
                      className={cn("p-4", alignments?.[colIdx] && `text-${alignments[colIdx]}`)}
                    >
                      {val}
                    </TableCell>
                  ))}
                </TableRow>
              ))
              : <TableRow key={`row-data-empty`} className="border-border/50 hover:bg-muted/30">
                <TableCell
                  key={`col-data-empty`}
                  colSpan={(labels.length > 0 ? labels.length : defaultLabels.length) + (numbering ? 1 : 0)}
                  className={cn("p-4 text-center")}
                >
                  <p className="text-muted-foreground text-sm">Data is empty</p>
                </TableCell>
              </TableRow>}
          </TableBody>
        </Table>

        {isPending && (
          <div className="absolute inset-0 bg-background/50 backdrop-blur-[2px] flex items-center justify-center">
            <span className="text-sm font-semibold text-muted-foreground animate-pulse">
              Memuat data...
            </span>
          </div>
        )}
      </div>

      {/* INTERNAL PAGINATION BAR */}
      <div className="flex pt-2 border-t items-center justify-between">
        <Field orientation="horizontal" className="w-fit">
          <FieldLabel htmlFor="rows-select">Rows per page</FieldLabel>
          <Select
            value={rowsPerPage}
            onValueChange={(v) => {
              setRowsPerPage(v as any);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-20" id="rows-select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="start">
              <SelectGroup>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="25">25</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
          <span className="text-xs text-muted-foreground ml-3">
            Showing {(page - 1) * Number(rowsPerPage) + (totalData > 0 ? 1 : 0)} to{" "}
            {Math.min(page * Number(rowsPerPage), totalData)} of {totalData}
          </span>
        </Field>

        <Pagination className="mx-0 w-fit">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                text="Prev"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
              />
            </PaginationItem>
            {Array.from({ length: Math.min(3, totalPages) }, (_, i) => {
              const pageNumber = i + 1;
              return (
                <PaginationItem key={pageNumber}>
                  <PaginationLink
                    isActive={page === pageNumber}
                    onClick={() => setPage(pageNumber)}
                  >
                    {pageNumber}
                  </PaginationLink>
                </PaginationItem>
              );
            })}
            {totalPages > 3 && (
              <PaginationItem>
                <PaginationEllipsis />
              </PaginationItem>
            )}
            <PaginationItem>
              <PaginationNext
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
}