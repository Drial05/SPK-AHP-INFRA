"use client";

import { useState } from "react";
import * as XLSX from "xlsx";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AllPairwise, Alternative, Criteria } from "@/types";
import { Import } from "lucide-react";

interface Props {
  alternatives: Alternative[];
  criteria: Criteria[];
  onImport: (matrix: AllPairwise) => void;
}

export default function ImportExcelDialog({
  alternatives,
  criteria,
  onImport,
}: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [open, setOpen] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) {
      setFile(e.target.files[0]);
    }
  };

  const handleImport = async () => {
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(
        "http://localhost:3000/api/ahp/pairwise/import-alternative-multisheet",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await res.json();
      alert(data.message || "File uploaded successfully");

      setOpen(false); // Tutup dialog
    } catch (err) {
      console.error(err);
      alert("Error uploading file");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Import /> Import Excel
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Import Pairwise Alternative</DialogTitle>
          <DialogDescription>
            Import data perbanding anda berformat excel
          </DialogDescription>
        </DialogHeader>
        <input
          type="file"
          accept=".xlsx, .xls"
          onChange={handleFileChange}
          className="mb-4"
        />
        <Button onClick={handleImport}>Import</Button>
      </DialogContent>
    </Dialog>
  );
}
