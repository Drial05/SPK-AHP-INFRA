import { Request, Response } from "express";
import {
  saveCriteriaPairwise,
  saveAlternativePairwise,
  getPairwiseCriteria,
  getPairwiseAlternatives,
} from "../../models/ahp/pairwiseModel";
import {
  buildMatrix,
  analyze,
  parseAHPValue,
  sanitizePairwiseData,
  normalize,
  getWeight,
  lambaMax,
} from "../../services/service.ahp";
import { db } from "../../utils/db";
import XLSX from "xlsx";
import multer from "multer";

const upload = multer({ storage: multer.memoryStorage() });

export async function getDataPairwiseCriteria(req: Request, res: Response) {
  try {
    const pairwiseData = await getPairwiseCriteria();
    res.json({ data: pairwiseData });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
}

export async function analyzeCriteria(req: Request, res: Response) {
  try {
    await db.query("DELETE FROM pairwise_criteria");

    await db.query("ALTER TABLE pairwise_criteria AUTO_INCREMENT = 1");

    await db.query("DELETE FROM criteria_weights");

    await db.query("ALTER TABLE criteria_weights AUTO_INCREMENT = 1");

    const { n, entries } = req.body;

    if (!Number.isInteger(n) || n <= 0) {
      return res.status(400).json({ message: "n harus integer > 0" });
    }

    if (!Array.isArray(entries) || entries.length === 0) {
      return res
        .status(400)
        .json({ message: "entries harus array tidak kosong" });
    }

    // simpan ke DB
    for (const e of entries) {
      console.log("Saving:", e);
      await saveCriteriaPairwise(e.criterionId1, e.criterionId2, e.value);
    }

    // mapping criterionId → index
    const uniqueIds = Array.from(
      new Set(entries.flatMap((e: any) => [e.criterionId1, e.criterionId2]))
    ).sort((a, b) => a - b);

    const idMap: Record<number, number> = {};
    uniqueIds.forEach((id, idx) => (idMap[id] = idx));

    const matrixEntries = entries.map((e: any) => ({
      i: idMap[e.criterionId1],
      j: idMap[e.criterionId2],
      value: e.value,
    }));

    const M = buildMatrix(uniqueIds.length, matrixEntries);
    const { weights, CI, CR } = analyze(M);

    // simpan ke criteria_weights
    for (let i = 0; i < uniqueIds.length; i++) {
      await db.query(
        "INSERT INTO criteria_weights (criterion_id, weight, CI, CR) VALUES (?, ?, ?, ?)",
        [uniqueIds[i], weights[i], CI, CR]
      );
    }

    res.json({ weights, CI, CR });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
}

// ================ alternatif ==================================
export const insertAlternativePairwise = async (
  req: Request,
  res: Response
) => {
  try {
    // data dikirim frontend dalam bentuk array of object
    // [{ criterionId: 1, alternativeId1: 1, alternativeId2: 2, value: 3 }, ...]
    const entries = req.body;

    if (!Array.isArray(entries) || entries.length === 0) {
      return res
        .status(400)
        .json({ message: "Data pairwise tidak boleh kosong" });
    }

    await saveAlternativePairwise(entries);

    return res.status(200).json({
      message: "Pairwise alternatif berhasil disimpan",
    });
  } catch (error: any) {
    console.error("Error insert pairwise alternatif:", error);
    return res.status(500).json({
      message: "Terjadi kesalahan server",
      error: error.message,
    });
  }
};

// helper: mapping pairwise entries → index berdasarkan altIndexMap
function mapEntriesWithAltIndex(
  pairs: any[],
  altIndexMap: Record<number, number>
) {
  const entries: { i: number; j: number; value: number }[] = [];

  for (const e of pairs) {
    const i = altIndexMap[e.alternative_id_1]; // jangan dibalik
    const j = altIndexMap[e.alternative_id_2];

    if (i === undefined || j === undefined) continue;
    if (i === j) continue;

    entries.push({ i, j, value: parseAHPValue(e.value) });
  }

  return entries;
}

function printMatrixDebug(
  M: number[][],
  alternatives: { id: number; name: string }[],
  title?: string
) {
  const n = M.length;
  const table: Record<string, any> = {};

  for (let i = 0; i < M.length; i++) {
    const row: Record<string, number> = {};
    for (let j = 0; j < M[i].length; j++) {
      // label kolom = nama alternatif penuh
      row[alternatives[j].name] = Number(M[i][j].toFixed(3));
    }
    // label baris = nama alternatif penuh
    table[alternatives[i].name] = row;
  }

  console.log(title ?? "=== Matriks Pairwise ===");
  console.table(table);
}

export async function analyzeAlternativeDebug(req: Request, res: Response) {
  try {
    await db.query("DELETE FROM alternative_weights");
    await db.query("ALTER TABLE alternative_weights AUTO_INCREMENT = 1");

    const [rows]: any = await db.query(
      `SELECT id, criterion_id, alternative_id_1, alternative_id_2, value 
       FROM pairwise_alternatives 
       ORDER BY criterion_id, alternative_id_1, alternative_id_2`
    );

    if (!rows || rows.length === 0) {
      return res
        .status(400)
        .json({ message: "Data pairwise alternative kosong" });
    }

    const [alternativesRows]: any = await db.query(
      "SELECT id, name FROM alternatives ORDER BY id ASC"
    );

    const altIndexMap: Record<number, number> = {};
    alternativesRows.forEach((alt: any, idx: number) => {
      altIndexMap[alt.id] = idx;
    });

    const nAlternative = alternativesRows.length;
    const criteriaSet = new Set<number>(rows.map((r: any) => r.criterion_id));
    const results: Record<number, any> = {};

    for (let criterionId of criteriaSet) {
      const filtered = rows.filter((e: any) => e.criterion_id === criterionId);
      const matrixEntries = mapEntriesWithAltIndex(filtered, altIndexMap);

      const M = buildMatrix(nAlternative, matrixEntries);

      // -- Trace log detail ---
      const N = normalize(M);
      const weights = getWeight(N);
      const λmax = lambaMax(M, weights);
      const CI = (λmax - M.length) / (M.length - 1);
      const CR =
        CI /
        ({
          1: 0,
          2: 0,
          3: 0.58,
          4: 0.9,
          5: 1.12,
          6: 1.24,
          7: 1.32,
          8: 1.41,
          9: 1.45,
          10: 1.49,
        }[M.length] ?? 1.49);

      // simpan trace log
      results[criterionId] = {
        criterionId,
        matrix: M.map((row, i) => ({
          [alternativesRows[i].name]: row.map((v) => Number(v.toFixed(4))),
        })),
        normalizedMatrix: N.map((row, i) => ({
          [alternativesRows[i].name]: row.map((v) => Number(v.toFixed(4))),
        })),
        weights: alternativesRows.map((alt: any, i: number) => ({
          alternative: alt.name,
          weight: Number(weights[i].toFixed(4)),
        })),
        lambaMax: Number(λmax.toFixed(4)),
        CI: Number(CI.toFixed(4)),
        CR: Number(CR.toFixed(4)),
      };

      if (weights.some((w) => isNaN(w))) continue;

      // Simpan ke DB
      for (let i = 0; i < nAlternative; i++) {
        await db.query(
          "INSERT INTO alternative_weights (criterion_id, alternative_id, weight) VALUES (?, ?, ?)",
          [criterionId, alternativesRows[i].id, weights[i]]
        );
      }
    }

    res.json({ results });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
}

export async function analyzeAlternative(req: Request, res: Response) {
  try {
    await db.query("DELETE FROM alternative_weights");

    await db.query("ALTER TABLE alternative_weights AUTO_INCREMENT = 1");

    // ambil data pairwise alternative dari db
    const [rows]: any = await db.query(
      `SELECT id, criterion_id, alternative_id_1, alternative_id_2, value 
      FROM pairwise_alternatives 
      ORDER BY criterion_id, alternative_id_1, alternative_id_2`
    );

    if (!rows || rows.length === 0) {
      return res
        .status(400)
        .json({ message: "Data pairwise alternative kosong" });
    }

    console.log("test");

    // ambil daftar alternatif dari DB (biar urutan konsisten dengan tabel alternatives)
    const [alternativesRows]: any = await db.query(
      "SELECT id, name FROM alternatives ORDER BY id ASC"
    );

    // mapping alternativeId -> index
    const altIndexMap: Record<number, number> = {};
    alternativesRows.forEach((alt: any, idx: any) => {
      altIndexMap[alt.id] = idx; // id asli → index array
    });

    const nAlternative = alternativesRows.length;
    const criteriaSet = new Set<number>(rows.map((r: any) => r.criterion_id));

    const results: Record<
      number,
      { weights: number[]; CI: number; CR: number }
    > = {};

    for (let criterionId of criteriaSet) {
      const filtered = rows.filter((e: any) => e.criterion_id === criterionId);

      // gunakan helper mapEntriesWithAltIndex
      const cleanFiltered = sanitizePairwiseData(filtered);

      const matrixEntries = mapEntriesWithAltIndex(cleanFiltered, altIndexMap);

      if (criterionId === 4) {
        console.log("=== matrixEntries (criterion", criterionId, ") ===");
        console.table(matrixEntries);
      }

      const M = buildMatrix(nAlternative, matrixEntries);

      // Debug: tampilkan matriks di console
      if (criterionId === 4) {
        printMatrixDebug(
          M,
          alternativesRows,
          `=== Matriks Pairwise Alternatif (criterion ${criterionId}) ===`
        );
      }

      const { weights, CI, CR } = analyze(M);

      if (weights.some((w) => isNaN(w))) {
        console.error(`NaN detected for criterion ${criterionId}, skip insert`);
        continue; // jangan simpan kalau NaN
      }

      results[criterionId] = { weights, CI, CR };

      // simpan ke db alternative weights
      for (let i = 0; i < nAlternative; i++) {
        await db.query(
          "INSERT INTO alternative_weights (criterion_id, alternative_id, weight) VALUES (?, ?, ?)",
          [criterionId, alternativesRows[i].id, weights[i]]
        );
      }
    }

    res.json({ results });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
}

export async function getDataPairwiseAlternative(req: Request, res: Response) {
  try {
    const data = await getPairwiseAlternatives();
    res.json({ data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
}

export const importPairwiseAlternative = [
  upload.single("file"), // field name "file"
  async (req: Request, res: Response) => {
    try {
      const criterionId = Number(req.body.criterionId);
      if (!criterionId) {
        return res.status(400).json({ message: "criterionId is required" });
      }

      if (!req.file) {
        return res.status(400).json({ message: "File is required" });
      }

      // Baca workbook
      const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];

      const data: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

      if (data.length < 2) {
        return res.status(400).json({ message: "File is empty or invalid" });
      }

      const headers = data[0].slice(1); // nama alternatif kolom
      const matrix: {
        alternative_id_1: number;
        alternative_id_2: number;
        value: number;
      }[] = [];

      // Contoh mapping alternatif name -> id
      const [alternativesRows] = await db.query(
        "SELECT id, name FROM alternatives"
      );
      const alternativesMap: Record<string, number> = {};
      (alternativesRows as any[]).forEach((row) => {
        alternativesMap[row.name] = row.id;
      });

      data.slice(1).forEach((row) => {
        const alt1Name = row[0];
        const alt1Id = alternativesMap[alt1Name];
        if (!alt1Id) return;

        row.slice(1).forEach((val, j) => {
          const alt2Name = headers[j];
          const alt2Id = alternativesMap[alt2Name];
          if (!alt2Id || val === undefined || val === null || val === "")
            return;

          // konversi string pecahan ke angka
          let value: number;
          if (typeof val === "string" && val.includes("/")) {
            const [num, denom] = val.split("/").map(Number);
            value = num / denom;
          } else {
            value = Number(val);
          }

          matrix.push({
            alternative_id_1: alt1Id,
            alternative_id_2: alt2Id,
            value,
          });
        });
      });

      // Simpan ke DB
      const insertPromises = matrix.map((item) =>
        db.query(
          "INSERT INTO pairwise_alternative (criterion_id, alternative_id_1, alternative_id_2, value) VALUES (?, ?, ?, ?)",
          [
            criterionId,
            item.alternative_id_1,
            item.alternative_id_2,
            item.value,
          ]
        )
      );

      await Promise.all(insertPromises);

      return res.json({
        message: "Pairwise alternative imported and saved to DB successfully",
        criterionId,
        total: matrix.length,
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Internal server error" });
    }
  },
];

export const importPairwiseAlternativeMultiSheet = [
  upload.single("file"),
  async (req: Request, res: Response) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "File is required" });
      }

      await db.query("DELETE FROM pairwise_alternatives");

      await db.query("ALTER TABLE pairwise_alternatives AUTO_INCREMENT = 1");

      const workbook = XLSX.read(req.file.buffer, { type: "buffer" });

      // Ambil semua alternatif dari DB
      const [alternativesRows] = await db.query(
        "SELECT id, name FROM alternatives"
      );
      const alternativesMap: Record<string, number> = {};
      (alternativesRows as any[]).forEach((row) => {
        alternativesMap[row.name] = row.id;
      });

      const allInsertPromises: Promise<any>[] = [];

      for (const sheetName of workbook.SheetNames) {
        // Cari criterionId berdasarkan sheetName
        const [criteriaRows] = await db.query(
          "SELECT id FROM criteria WHERE name = ?",
          [sheetName]
        );
        if ((criteriaRows as any[]).length === 0) continue;
        const criterionId = (criteriaRows as any[])[0].id;

        const worksheet = workbook.Sheets[sheetName];
        const data: any[][] = XLSX.utils.sheet_to_json(worksheet, {
          header: 1,
        });
        if (data.length < 2) continue;

        const headers = data[0].slice(1);

        data.slice(1).forEach((row) => {
          const alt1Name = row[0];
          const alt1Id = alternativesMap[alt1Name];
          if (!alt1Id) return;

          row.slice(1).forEach((val, j) => {
            const alt2Name = headers[j];
            const alt2Id = alternativesMap[alt2Name];
            if (!alt2Id || val === undefined || val === null || val === "")
              return;

            // Parse pecahan
            let value: number;
            if (typeof val === "string" && val.includes("/")) {
              const [num, denom] = val.split("/").map(Number);
              value = num / denom;
            } else {
              value = Number(val);
            }

            // Simpan ke DB
            allInsertPromises.push(
              db.query(
                "INSERT INTO pairwise_alternatives (criterion_id, alternative_id_1, alternative_id_2, value) VALUES (?, ?, ?, ?)",
                [criterionId, alt1Id, alt2Id, value]
              )
            );
          });
        });
      }

      await Promise.all(allInsertPromises);

      return res.json({
        message: "Pairwise alternatives imported from all sheets successfully",
        total: allInsertPromises.length,
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Internal server error" });
    }
  },
];
