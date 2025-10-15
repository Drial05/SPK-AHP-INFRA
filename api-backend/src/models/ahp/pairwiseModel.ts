import { AlternativePairwise, Comparison } from "../../types";
import { db } from "../../utils/db";

// ================= Alterntive =======================
export async function getPairwiseCriteria() {
  const query = `
    SELECT
        p.id,
        p.value,
        c1.name AS criterion_id_1,
        c2.name AS criterion_id_2
    FROM pairwise_criteria p
    JOIN criteria c1 ON p.criterion_id_1 = c1.id
    JOIN criteria c2 ON p.criterion_id_2 = c2.id
    ORDER BY p.id;
    `;
  const [rows] = await db.execute(query);
  return rows;
}

// Get by ID
export async function getPairwiseCriteriaById(
  id: number
): Promise<Comparison | null> {
  const [rows] = await db.query(
    "SELECT * FROM pairwise_criteria WHERE id = ?",
    [id]
  );
  const results = rows as Comparison[];
  return results.length ? results[0] : null;
}

export async function saveCriteriaPairwise(
  criterionId1: number,
  criterionId2: number,
  value: number
) {
  await db.query(
    "INSERT INTO pairwise_criteria (criterion_id_1, criterion_id_2, value) VALUES (?, ?, ?)",
    [criterionId1, criterionId2, value]
  );
}

// Update
export async function updatePairwiseCriteria(
  id: number,
  value: number
): Promise<any> {
  const [result] = await db.query(
    "UPDATE pairwise_criteria SET value = ? WHERE id = ?",
    [value, id]
  );
  return result;
}

// Delete
export async function deletePairwiseCriteria(id: number): Promise<any> {
  const [result] = await db.query(
    "DELETE FROM pairwise_criteria WHERE id = ?",
    [id]
  );
  return result;
}

// ================= Alterntive =======================

export async function saveAlternativePairwise(entries: AlternativePairwise[]) {
  if (entries.length === 0) return;

  const values: any[] = [];
  const placeholders: string[] = [];

  entries.map((e) => {
    placeholders.push("(?, ?, ?, ?)");
    values.push(e.criterionId, e.alternativeId1, e.alternativeId2, e.value);
  });

  await db.query("DELETE FROM pairwise_alternatives");

  await db.query("ALTER TABLE pairwise_alternatives AUTO_INCREMENT = 1");

  const sql = `INSERT INTO pairwise_alternatives 
    (criterion_id, alternative_id_1, alternative_id_2, value) 
    VALUES ${placeholders.join(", ")}
  `;

  await db.query(sql, values);
}

function formatValue(val: any) {
  const num = parseFloat(val);
  if (Number.isInteger(num)) {
    return num.toString(); // 1.00000 → "1"
  }
  return parseFloat(num.toFixed(5)).toString(); // buang trailing zero
}

export async function getPairwiseAlternatives() {
  const query = `
    SELECT
      p.id,
      p.value,
      c.name AS criterion,
      a1.name AS alternative_1,
      a2.name AS alternative_2
    FROM pairwise_alternatives p
    JOIN criteria c ON p.criterion_id = c.id
    JOIN alternatives a1 ON p.alternative_id_1 = a1.id
    JOIN alternatives a2 ON p.alternative_id_2 = a2.id
    ORDER BY p.id;
  `;
  const [rows] = await db.execute(query);
  // format sebelum return
  return (rows as any[]).map((r) => ({
    ...r,
    value: formatValue(r.value),
  }));
}
