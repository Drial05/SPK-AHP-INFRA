import { AlternativePairwise2 } from "../types";

const RI_MAP: Record<number, number> = {
  1: 0.0,
  2: 0.0,
  3: 0.58,
  4: 0.9,
  5: 1.12,
  6: 1.24,
  7: 1.32,
  8: 1.41,
  9: 1.45,
  10: 1.49,
};

// Fungsi untuk parsing nilai AHP (termasuk pecahan)
export function parseAHPValue(val: string | number): number {
  if (val === null || val === undefined) return 1;
  if (typeof val === "number") {
    if (!isFinite(val) || val === 0) return 1;
    return val;
  }
  const s = String(val).trim();

  // support "a/b" or "a:b"
  const fracMatch = s.match(/^(-?\d+(\.\d+)?)\s*[\/:]\s*(-?\d+(\.\d+)?)$/);
  if (fracMatch) {
    const a = parseFloat(fracMatch[1]);
    const b = parseFloat(fracMatch[3]);
    if (!b || !isFinite(a) || !isFinite(b)) return 1;
    return a / b;
  }

  // plain number
  const num = parseFloat(s);
  if (!isFinite(num)) return 1;
  return num;
}

export function sanitizePairwiseData(
  data: AlternativePairwise2[]
): AlternativePairwise2[] {
  const clean: AlternativePairwise2[] = [];
  const seen = new Set<string>();

  for (const row of data) {
    const { alternative_id_1, alternative_id_2, criterion_id } = row;
    if (alternative_id_1 === alternative_id_2) continue;

    const key =
      alternative_id_1 < alternative_id_2
        ? `${criterion_id}-${alternative_id_1}-${alternative_id_2}`
        : `${criterion_id}-${alternative_id_2}-${alternative_id_1}`;

    if (!seen.has(key)) {
      clean.push(row);
      seen.add(key);
    }
  }
  return clean;
}

export function buildMatrix(
  n: number,
  entries: { i: number; j: number; value: number }[],
  fromDB: boolean = true
) {
  const M: number[][] = Array.from({ length: n }, () => Array(n).fill(1));

  for (const { i, j, value } of entries) {
    if (fromDB) {
      // langsung pakai nilai dari DB
      M[i][j] = value;
    } else {
      // mode default (hanya 1 arah, butuh reciprocal)
      M[i][j] = value;
      M[j][i] = 1 / value;
    }
  }

  return M;
}

export function normalize(M: number[][]): number[][] {
  const n = M.length;
  const colSums = Array(n).fill(0);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) colSums[j] += M[i][j];
    if (colSums[j] === 0) colSums[j] = 1; // prevent div0
  }

  const N = M.map((row) =>
    row.map((val, j) => Number((val / colSums[j]).toFixed(4)))
  );

  // rata-rata tiap baris
  const rowAverages = N.map((row) =>
    Number((row.reduce((a, b) => a + b, 0) / n).toFixed(4))
  );

  return N;
}

export function getWeight(N: number[][]): number[] {
  return N.map((row) => row.reduce((a, b) => a + b, 0) / N.length);
}

export function lambaMax(M: number[][], w: number[]) {
  const n = M.length;
  const Mw = M.map((row) => row.reduce((sum, val, j) => sum + val * w[j], 0));
  const ratios = Mw.map((val, i) => {
    if (!w[i] || w[i] === 0) {
      console.warn("Weight is 0 at index", i);
      return val / 1e-9;
    }
    return val / w[i];
  });
  return ratios.reduce((a, b) => a + b, 0) / n;
}

export function analyze(M: number[][]) {
  const N = normalize(M);

  const weights = getWeight(N);

  const λmax = lambaMax(M, weights);

  const CI = (λmax - M.length) / (M.length - 1);

  const CR = CI / (RI_MAP[M.length] ?? 1.49);

  return { weights, CI, CR };
}
