"use client";

import useSWR from "swr";
import { Ranking, columns } from "./columns";
import { DataTable } from "./data-table";
import { Table as TableType } from "@tanstack/react-table";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface TableRow {
  id: number;
  alternative_name: string;
  final_score: number;
  rank_order: number;
}

type RankingResponse = {
  data: Ranking[];
  total: number;
};

const fetcher = async (url: string): Promise<RankingResponse> => {
  const res = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!res.ok) {
    throw new Error("Failed to fetch candidates");
  }

  const json = await res.json();
  return json as RankingResponse;
};

export default function AlternativePage() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const limit = 10;
  const { data, error, isLoading } = useSWR<RankingResponse>(
    `http://localhost:3000/api/ahp/ranking?page=${page}&limit=${limit}`,
    fetcher,
    {
      refreshInterval: 5000,
    }
  );

  const [tableInstance, setTableInstance] = useState<TableType<any> | null>(
    null
  );
  const [rowSelection, setRowSelection] = useState({});

  useEffect(() => {
    if (error) {
      toast.dismiss();
      toast.error("Failed to fetch rangking", {
        style: {
          background: "#fff",
          color: "#EF4444",
        },
        icon: "❌",
        duration: 3000,
      });
      router.refresh();
    }
  }, [error, router]);

  if (isLoading) return <p className="px-4">Loading data...</p>;

  // console.log(data);

  // hapus multiple alternative
  const handleDelete = async () => {
    if (!tableInstance) {
      toast.error("Tabel belum siap. coba lagi");
      return;
    }

    const selectedRows = tableInstance.getSelectedRowModel().rows || [];

    if (selectedRows.length === 0) {
      toast.error("Tidak ada rankings yang di pilih");
      return;
    }

    const selecttedRangkings = selectedRows.map(
      (row) => (row.original as TableRow).id
    );

    // hitung total jumlah alternative yang akan di hapus
    const totalRanking =
      data?.data?.filter((rangking) =>
        selecttedRangkings.includes(Number(rangking.id))
      ).length || 0;

    const confirmDelete = confirm(
      `Ranking yang di pilih memiliki total ${totalRanking} skor.\nSemua skor ini akan di hapus \n Yakin ingin melanjutkan?`
    );

    if (!confirmDelete) return;

    try {
      const res = await fetch("http://localhost:3000/api/ahp/ranking", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(selecttedRangkings),
      });

      if (!res.ok) throw new Error("Failed to delete rangking");

      location.reload();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="container mx-auto px-2">
      <DataTable
        columns={columns}
        data={data?.data || []}
        total={data?.total || 0}
        onDelete={handleDelete}
        page={page}
        limit={limit}
        onPageChange={setPage}
        onTableReady={(table) => setTableInstance(table)}
        rowSelection={rowSelection}
        setRowSelection={setRowSelection}
      />
    </div>
  );
}
