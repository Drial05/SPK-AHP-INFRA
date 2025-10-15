import { Ranking } from "../../types";
import { db } from "../../utils/db";

export const getRankingPage = async (
  pageSize: number,
  offset: number
): Promise<{
  data: Ranking[];
  totalRows: number;
  totalPages: number;
}> => {
  const [rows] = await db.query(
    `SELECT 
        r.id,
        c.name AS alternative_name,
        r.final_score,
        r.rank_order 
    FROM global_rankings r
    JOIN alternatives c ON r.alternative_id = c.id
    ORDER BY r.rank_order
    LIMIT ? OFFSET ?`,
    [pageSize, offset]
  );

  const [countResult] = await db.query(
    "SELECT COUNT(*) as total from alternatives"
  );
  const totalRows = (countResult as any[])[0].total;
  const totalPages = Math.ceil(totalRows / pageSize);

  return {
    data: rows as Ranking[],
    totalRows,
    totalPages,
  };
};

export const deleteRanking = async (ids: number[]) => {
  const conn = await db.getConnection();

  try {
    const result = await conn.query(
      `DELETE FROM global_rankings WHERE id IN (?)`,
      [ids]
    );

    return result;
  } catch (err) {
    throw err;
  } finally {
    conn.release();
  }
};
