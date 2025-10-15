"use client";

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
import { useState } from "react";

interface PairwiseComparisonProps {
  criteria: Criteria[];
  onSubmit: (
    data: { criterion1: number; criterion2: number; value: number }[]
  ) => void;
}

export function PairwiseComparison({
  criteria,
  onSubmit,
}: PairwiseComparisonProps) {
  const [comparisons, setComparisons] = useState<
    { criterion1: number; criterion2: number; value: number }[]
  >([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [value, setValue] = useState<number>(1);
  const [reciprocal, setReciprocal] = useState(false);
  const [open, setOpen] = useState(false);

  // buat pasangan criteria
  const pairs: { criterion1: Criteria; criterion2: Criteria }[] = [];
  for (let i = 0; i < criteria.length; i++) {
    for (let j = i + 1; j < criteria.length; j++) {
      pairs.push({ criterion1: criteria[i], criterion2: criteria[j] });
    }
  }

  const currentPair = pairs[currentIndex] ?? null;

  const handleNext = () => {
    if (!currentPair) return;

    const finalValue = reciprocal ? 1 / value : value;

    const newComparison = {
      criterion1: currentPair.criterion1.id,
      criterion2: currentPair.criterion2.id,
      value: finalValue,
    };

    setComparisons((prev) => {
      const updated = [...prev, newComparison];
      if (currentIndex < pairs.length - 1) {
        setCurrentIndex(currentIndex + 1);
        setValue(1);
        setReciprocal(false);
      } else {
        onSubmit(updated);
        setOpen(false);
        setCurrentIndex(0);
        setValue(1);
        setReciprocal(false);
        return [];
      }
      return updated;
    });
  };

  const getLabel = (val: number) => {
    switch (val) {
      case 1:
        return "Sama penting";
      case 3:
        return "Sedikit lebih penting";
      case 5:
        return "Lebih penting";
      case 7:
        return "Sangat lebih penting";
      case 9:
        return "Mutlak lebih penting";
      default:
        return `Nilai di antara (${val})`;
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button disabled={criteria.length < 2}>
          Start Pairwise Comparison
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Pairwise Comparison</DialogTitle>
          <DialogDescription>
            Bandingkan setiap kriteria dengan skala 1–9 atau pecahannya.
          </DialogDescription>
        </DialogHeader>

        <Card className="border-none shadow-none">
          <CardContent>
            {currentPair ? (
              <div>
                <div className="flex justify-between mb-4">
                  <Label className="font-semibold">
                    {currentPair.criterion1.name}
                  </Label>
                  <Label className="font-semibold">
                    {currentPair.criterion2.name}
                  </Label>
                </div>

                {/* Toggle Reciprocal */}
                <div className="flex justify-center mb-4">
                  <Button
                    variant={reciprocal ? "default" : "outline"}
                    onClick={() => setReciprocal(!reciprocal)}
                  >
                    {reciprocal ? "Balik (1/n)" : "Normal"}
                  </Button>
                </div>

                {/* Input angka */}
                <div className="flex flex-col gap-2 mb-4">
                  <Label htmlFor="value">Nilai Perbandingan (1 – 9)</Label>
                  <Input
                    id="value"
                    type="number"
                    min={1}
                    max={9}
                    step="0.0001"
                    value={value}
                    onChange={(e) => setValue(Number(e.target.value))}
                  />
                </div>

                {/* Keterangan nilai */}
                <p className="text-center mb-4">
                  {reciprocal
                    ? `${currentPair.criterion2.name} lebih penting (${(
                        1 / value
                      ).toFixed(4)})`
                    : `${currentPair.criterion1.name} lebih penting (${value})`}
                  <br />
                  <span className="text-sm text-gray-500">
                    {getLabel(value)}
                  </span>
                </p>

                <Button onClick={handleNext} className="w-full">
                  {currentIndex === pairs.length - 1 ? "Selesai" : "Lanjut"}
                </Button>
              </div>
            ) : (
              <p className="text-center">
                Belum ada criteria cukup untuk perbandingan
              </p>
            )}
          </CardContent>
        </Card>
      </DialogContent>
    </Dialog>
  );
}
