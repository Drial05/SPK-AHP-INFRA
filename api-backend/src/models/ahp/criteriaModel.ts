import { db } from "../../utils/db";
import { ResultSetHeader } from "mysql2";
import { Criteria } from "../../types";

export const getAllCriteria = async (): Promise<Criteria[]> => {
  const [rows] = await db.query("SELECT * FROM criteria");
  return rows as Criteria[];
};

export const getPageCriteria = async (
  pageSize: number,
  offset: number
): Promise<{
  data: Criteria[];
  totalRows: number;
  totalPages: number;
}> => {
  const [rows] = await db.query("SELECT * FROM criteria LIMIT ? OFFSET ?", [
    pageSize,
    offset,
  ]);

  const [countResult] = await db.query(
    "SELECT COUNT(*) as total from criteria"
  );

  const totalRows = (countResult as any[])[0].total;
  const totalPages = Math.ceil(totalRows / pageSize);

  return {
    data: rows as Criteria[],
    totalRows,
    totalPages,
  };
};

export const createCriteria = async (
  name: string,
  description: string
): Promise<void> => {
  await db.query("INSERT INTO criteria (name, description) VALUES (?, ?)", [
    name,
    description,
  ]);
};

export const updateCriteria = async (
  id: number,
  name: string,
  description: string
): Promise<ResultSetHeader> => {
  const [result] = await db.execute<ResultSetHeader>(
    "UPDATE criteria SET name = ?, description = ? WHERE id = ?",
    [name, description, id]
  );
  return result;
};

export const deleteCriteria = async (id: number) => {
  const [result] = await db.execute<ResultSetHeader>(
    "DELETE FROM criteria WHERE id = ?",
    [id]
  );
  return result;
};
