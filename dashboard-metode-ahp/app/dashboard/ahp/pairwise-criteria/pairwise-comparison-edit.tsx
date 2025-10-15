"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Criteria } from "@/types";

interface Comparison {
  criterion1: number;
  criterion2: number;
  value: number;
}

interface EditPairwiseComparisonProps {
  criteria: Criteria[];
  comparisons: Comparison[]; // hasil lama yang mau diedit
  onUpdate: (data: Comparison[]) => void;
}

export function EditPairwiseComparison({
  criteria,
  comparisons,
  onUpdate,
}: EditPairwiseComparisonProps) {
  const [localComparisons, setLocalComparisons] =
    useState<Comparison[]>(comparisons);
  const [open, setOpen] = useState(false);

  const handleChange = (
    index: number,
    field: "criterion1" | "criterion2" | "value",
    newValue: number
  ) => {
    const updated = [...localComparisons];
    updated[index] = { ...updated[index], [field]: newValue };
    setLocalComparisons(updated);
  };

  const handleSave = () => {
    onUpdate(localComparisons);
    setOpen(false);
  };

  // ambil nama criteria
  const getName = (id: number) =>
    criteria.find((c) => c.id === id)?.name || `ID-${id}`;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button disabled={localComparisons.length === 0}>
          Edit Perbandingan
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Edit Pairwise Comparison</DialogTitle>
          <DialogDescription>
            Ubah nilai perbandingan yang sudah ada.
          </DialogDescription>
        </DialogHeader>

        <Card className="border-none shadow-none">
          <CardContent className="space-y-4">
            {localComparisons.map((comp, index) => (
              <div
                key={index}
                className="grid grid-cols-12 items-center gap-2 border p-3 rounded-md"
              >
                <Label className="col-span-3 font-semibold">
                  {getName(comp.criterion1)}
                </Label>
                <div className="col-span-6 flex flex-col">
                  <Input
                    type="number"
                    step="0.0001"
                    min={0.1111} // biar reciprocal tetap masuk
                    max={9}
                    value={comp.value}
                    onChange={(e) =>
                      handleChange(index, "value", Number(e.target.value))
                    }
                  />
                  <span className="text-xs text-gray-500">
                    {comp.value < 1
                      ? `${getName(comp.criterion2)} lebih penting (${
                          comp.value
                        })`
                      : `${getName(comp.criterion1)} lebih penting (${
                          comp.value
                        })`}
                  </span>
                </div>
                <Label className="col-span-3 font-semibold text-right">
                  {getName(comp.criterion2)}
                </Label>
              </div>
            ))}

            <Button onClick={handleSave} className="w-full">
              Simpan Perubahan
            </Button>
          </CardContent>
        </Card>
      </DialogContent>
    </Dialog>
  );
}
