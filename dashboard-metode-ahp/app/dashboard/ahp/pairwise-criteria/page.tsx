"use client";

import useSWR from "swr";
import { DataTable } from "./data-table";
import { createColumns } from "./columns";
import { buildPairwiseCriteriaMatrix, createRowsCriteria } from "@/utils/utils";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function PairwiseMatrixPage() {
  const { data, error } = useSWR(
    "http://localhost:3000/api/ahp/pairwise/criteria",
    fetcher
  );

  if (error) return <div>Error loading data</div>;
  if (!data) return <div>Loading...</div>;

  // daftar criteria urut sesuai API / tabel
  // ambil semua nama criteria unik dari data API
  const criteriaSet = new Set<string>();
  data.data.forEach((item: any) => {
    criteriaSet.add(item.criterion_id_1);
    criteriaSet.add(item.criterion_id_2);
  });

  const criteria = Array.from(criteriaSet);

  const matrix = buildPairwiseCriteriaMatrix(criteria, data.data);
  const columns = createColumns(criteria);
  const rows = createRowsCriteria(criteria, matrix);

  return (
    <div className="px-2">
      <DataTable columns={columns} data={rows} />
    </div>
  );
}
