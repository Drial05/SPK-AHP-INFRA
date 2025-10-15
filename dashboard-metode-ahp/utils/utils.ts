type PairwiseCriteria = {
  criterion_id_1: string;
  criterion_id_2: string;
  value: string;
};

type PairwiseAlternative = {
  alternative_1: string;
  alternative_2: string;
  value: string;
};

// fungsi helper untuk format angka
function formatValue(val: number): string {
  if (Number.isInteger(val)) return val.toString();
  return val.toFixed(2); // 2 desimal
}

// build matriks pairwise lengkap dengan invers
export function buildPairwiseCriteriaMatrix(
  criteria: string[],
  data: PairwiseCriteria[]
) {
  const n = criteria.length;
  const matrix: string[][] = Array.from({ length: n }, () =>
    Array(n).fill("1")
  );

  for (const item of data) {
    const i = criteria.indexOf(item.criterion_id_1);
    const j = criteria.indexOf(item.criterion_id_2);
    if (i === -1 || j === -1) continue;

    const value = parseFloat(item.value);
    matrix[i][j] = formatValue(value); // atas diagonal
    matrix[j][i] = formatValue(1 / value); // bawah diagonal = invers
  }

  return matrix;
}

// buat rows untuk tabel
export function createRowsCriteria(criteria: string[], matrix: string[][]) {
  // row.criteria = nama criteria (baris)
  return criteria.map((c, i) => {
    const row: any = { criteria: c }; // nama criteria sebagai baris
    criteria.forEach((col, j) => {
      row[col] = matrix[i][j];
    });
    return row;
  });
}

// build matriks pairwise lengkap dengan invers
export function buildPairwiseAlternativeMatrix(
  alternative: string[],
  data: PairwiseAlternative[]
) {
  const n = alternative.length;
  const matrix: string[][] = Array.from({ length: n }, () =>
    Array(n).fill("1")
  );

  for (const item of data) {
    const i = alternative.indexOf(item.alternative_1);
    const j = alternative.indexOf(item.alternative_2);
    if (i === -1 || j === -1) continue;

    const value = parseFloat(item.value);
    matrix[i][j] = formatValue(value); // atas diagonal
    matrix[j][i] = formatValue(1 / value); // bawah diagonal = invers
  }

  return matrix;
}

// buat rows untuk tabel
export function createRowsAlternative(
  alternative: string[],
  matrix: string[][]
) {
  // row.criteria = nama criteria (baris)
  return alternative.map((c, i) => {
    const row: any = { alternative: c }; // nama criteria sebagai baris
    alternative.forEach((col, j) => {
      row[col] = matrix[i][j];
    });
    return row;
  });
}
