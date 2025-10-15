import { db } from "../../utils/db";
import { ResultSetHeader } from "mysql2";
import { Alternative } from "../../types";

export const getAlternatives = async (): Promise<Alternative[]> => {
  const [rows] = await db.query("SELECT * FROM alternatives");
  return rows as Alternative[];
};

export const getAlternativePage = async (
  pageSize: number,
  offset: number
): Promise<{
  data: Alternative[];
  totalRows: number;
  totalPages: number;
}> => {
  const [rows] = await db.query("SELECT * FROM alternatives LIMIT ? OFFSET ?", [
    pageSize,
    offset,
  ]);

  const [countResult] = await db.query(
    "SELECT COUNT(*) as total from alternatives"
  );
  const totalRows = (countResult as any[])[0].total;
  const totalPages = Math.ceil(totalRows / pageSize);

  return {
    data: rows as Alternative[],
    totalRows,
    totalPages,
  };
};

export const createAlternative = async (alternative: Alternative) => {
  await db.query("INSERT INTO alternatives (name, description) VALUES (?, ?)", [
    alternative.name,
    alternative.description,
  ]);
};

export const updateAlternative = async (
  id: number,
  name: string,
  description: string
): Promise<ResultSetHeader> => {
  const [result] = await db.execute<ResultSetHeader>(
    "UPDATE alternatives SET name = ?, description = ? WHERE id = ?",
    [name, description, id]
  );
  return result;
};

export const deleteAlternative = async (ids: number[]) => {
  const conn = await db.getConnection();

  try {
    const result = await conn.query(
      `DELETE FROM alternatives WHERE id IN (?)`,
      [ids]
    );

    return result;
  } catch (err) {
    throw err;
  } finally {
    conn.release();
  }
};
