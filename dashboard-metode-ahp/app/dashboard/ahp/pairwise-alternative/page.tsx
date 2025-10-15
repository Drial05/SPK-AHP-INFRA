"use client";

import { useState, useEffect } from "react";
import PairwiseMatrixTabs from "./pairwiseMatriksTabs";
import { AllPairwise, Alternative, Criteria } from "@/types";
import { toast } from "sonner";

export default function PairwiseAlternativePage() {
  const [alternatives, setAlternatives] = useState<Alternative[]>([]);
  const [criteria, setCriteria] = useState<Criteria[]>([]);
  const [allMatrix, setAllMatrix] = useState<AllPairwise>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [altRes, critRes, pairwiseRes] = await Promise.all([
          fetch("http://localhost:3000/api/ahp/alternative/all"),
          fetch("http://localhost:3000/api/ahp/criteria"),
          fetch("http://localhost:3000/api/ahp/pairwise/alternative"),
        ]);

        const altData = await altRes.json();
        const critData = await critRes.json();
        const pairwiseData = await pairwiseRes.json();

        setAlternatives(Array.isArray(altData) ? altData : []);
        setCriteria(Array.isArray(critData.data) ? critData.data : []);

        // 🔥 mapping data pairwise ke allMatrix
        if (Array.isArray(pairwiseData.data) && pairwiseData.data.length > 0) {
          const mapped: AllPairwise = {};
          pairwiseData.data.forEach((item: any) => {
            const criterionId = critData.data.find(
              (c: Criteria) => c.name === item.criterion
            )?.id;
            const alt1Id = altData.find(
              (a: Alternative) => a.name === item.alternative_1
            )?.id;
            const alt2Id = altData.find(
              (a: Alternative) => a.name === item.alternative_2
            )?.id;

            if (criterionId && alt1Id && alt2Id) {
              if (!mapped[criterionId]) mapped[criterionId] = {};
              if (!mapped[criterionId][alt1Id])
                mapped[criterionId][alt1Id] = {};
              mapped[criterionId][alt1Id][alt2Id] = item.value.toString();
            }
          });
          setAllMatrix(mapped);
        } else {
          setAllMatrix({}); // kosong → bisa diinput
        }
      } catch (err) {
        console.error(err);
        toast.error("Gagal mengambil data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleChangeMatrix = (
    criterionId: number,
    alt1Id: number,
    alt2Id: number,
    value: string
  ) => {
    setAllMatrix((prev: any) => ({
      ...prev,
      [criterionId]: {
        ...prev[criterionId],
        [alt1Id]: {
          ...prev[criterionId]?.[alt1Id],
          [alt2Id]: value,
        },
      },
    }));
  };

  const handleSubmit = async () => {
    try {
      const entries: {
        criterionId: number;
        alternativeId1: number;
        alternativeId2: number;
        value: number;
      }[] = [];

      Object.keys(allMatrix).forEach((criterionIdStr) => {
        const criterionId = Number(criterionIdStr);
        const alt1Obj = allMatrix[criterionId];
        if (!alt1Obj) return;

        Object.keys(alt1Obj).forEach((alt1IdStr) => {
          const alt1Id = Number(alt1IdStr);
          const alt2Obj = alt1Obj[alt1Id];
          if (!alt2Obj) return;

          Object.keys(alt2Obj).forEach((alt2IdStr) => {
            const alt2Id = Number(alt2IdStr);
            const value = alt2Obj[alt2Id];
            if (value && alt1Id !== alt2Id) {
              entries.push({
                criterionId,
                alternativeId1: alt1Id,
                alternativeId2: alt2Id,
                value: parseFloat(value),
              });
            }
          });
        });
      });

      const res = await fetch(
        "http://localhost:3000/api/ahp/pairwise/pairwise-alternatives",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(entries),
        }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Gagal simpan data");

      toast.success(data.message || "Pairwise berhasil disimpan");
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Error submitting data");
    }
  };

  if (loading) return <p>Loading...</p>;
  if (alternatives.length === 0 || criteria.length === 0)
    return <p>Tidak ada data</p>;

  return (
    <div className="px-2">
      <PairwiseMatrixTabs
        alternatives={alternatives}
        criteria={criteria}
        allMatrix={allMatrix}
        onChangeMatrix={handleChangeMatrix}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
