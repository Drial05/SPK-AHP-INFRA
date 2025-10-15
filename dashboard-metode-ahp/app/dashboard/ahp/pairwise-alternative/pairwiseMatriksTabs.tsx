"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AllPairwise, Alternative, Criteria } from "@/types";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

interface Props {
  alternatives: Alternative[];
  criteria: Criteria[];
  allMatrix: AllPairwise;
  onChangeMatrix: (
    criterionId: number,
    alt1Id: number,
    alt2Id: number,
    value: string
  ) => void;
  // onImport: (matrix: AllPairwise) => void;
  onSubmit: () => void;
}

export default function PairwiseMatrixTabs({
  alternatives,
  criteria,
  allMatrix,
  onChangeMatrix,
  onSubmit,
}: Props) {
  const [activeTab, setActiveTab] = useState<string>(
    criteria[0]?.id.toString() || ""
  );

  const [localValues, setLocalValues] = useState<Record<string, string>>({});

  // 🔧 fungsi normalisasi angka
  const normalizeValue = (num: number): string => {
    return Number.isInteger(num) ? num.toString() : num.toFixed(4);
  };

  // handle input change sementara
  const handleChange = (
    criterionId: number,
    alt1Id: number,
    alt2Id: number,
    val: string
  ) => {
    const key = `${criterionId}-${alt1Id}-${alt2Id}`;
    setLocalValues((prev) => ({ ...prev, [key]: val }));
  };

  // handle selesai input (blur)
  const handleBlur = (
    criterionId: number,
    alt1Id: number,
    alt2Id: number,
    val: string
  ) => {
    const key = `${criterionId}-${alt1Id}-${alt2Id}`;
    const reciprocalKey = `${criterionId}-${alt2Id}-${alt1Id}`;

    if (val.trim() === "") {
      setLocalValues((prev) => ({
        ...prev,
        [key]: "",
        [reciprocalKey]: "",
      }));
      onChangeMatrix(criterionId, alt1Id, alt2Id, "");
      onChangeMatrix(criterionId, alt2Id, alt1Id, "");
      return;
    }

    const normalized = val.replace(",", ".");
    const num = parseFloat(normalized);

    if (isNaN(num) || num <= 0) {
      toast.error("Nilai harus berupa angka positif lebih dari 0", {
        icon: "⚠️",
      });
      setLocalValues((prev) => ({
        ...prev,
        [key]: "",
        [reciprocalKey]: "",
      }));
      onChangeMatrix(criterionId, alt1Id, alt2Id, "");
      onChangeMatrix(criterionId, alt2Id, alt1Id, "");
      return;
    }

    // normalisasi nilai utama
    const displayValue = normalizeValue(num);

    // hitung reciprocal
    const reciprocalRaw = 1 / num;
    const reciprocal = normalizeValue(reciprocalRaw);

    // update state global
    onChangeMatrix(criterionId, alt1Id, alt2Id, displayValue);
    onChangeMatrix(criterionId, alt2Id, alt1Id, reciprocal);

    // update state lokal
    setLocalValues((prev) => ({
      ...prev,
      [key]: displayValue,
      [reciprocalKey]: reciprocal,
    }));
  };

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab}>
      <div className="flex items-center gap-4">
        <TabsList className="gap-4">
          {criteria.map((c) => (
            <TabsTrigger key={c.id} value={c.id.toString()}>
              {c.name}
            </TabsTrigger>
          ))}
        </TabsList>

        <Button onClick={onSubmit} variant="default">
          Simpan Pairwise
        </Button>
      </div>

      {criteria.map((c) => (
        <TabsContent key={c.id} value={c.id.toString()}>
          <Table>
            <TableCaption>Pairwise Matrix for {c.name}</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Alternatives</TableHead>
                {alternatives.map((alt) => (
                  <TableHead key={alt.id}>{alt.name}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {alternatives.length > 0 ? (
                alternatives.map((alt1) => (
                  <TableRow key={alt1.id}>
                    <TableCell className="font-semibold">{alt1.name}</TableCell>
                    {alternatives.map((alt2) => {
                      const key = `${c.id}-${alt1.id}-${alt2.id}`;
                      const rawValue =
                        localValues[key] ??
                        allMatrix[c.id]?.[alt1.id]?.[alt2.id] ??
                        "";

                      return (
                        <TableCell key={alt2.id} className="text-center">
                          {alt1.id === alt2.id ? (
                            "1"
                          ) : (
                            <input
                              type="text"
                              inputMode="decimal"
                              className="w-20 border rounded px-1 text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="isi"
                              value={rawValue}
                              onChange={(e) =>
                                handleChange(
                                  c.id,
                                  alt1.id,
                                  alt2.id,
                                  e.target.value
                                )
                              }
                              onBlur={(e) =>
                                handleBlur(
                                  c.id,
                                  alt1.id,
                                  alt2.id,
                                  e.target.value
                                )
                              }
                            />
                          )}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={alternatives.length + 1}
                    className="h-24 text-center text-gray-500"
                  >
                    No results.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TabsContent>
      ))}
    </Tabs>
  );
}
