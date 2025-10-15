import { Request, Response } from "express";
import { db } from "../../utils/db"; // asumsi kamu pakai mysql2/promise
import { deleteRanking, getRankingPage } from "../../models/ahp/rankingModel";

export const calculateGlobalRanking = async (req: Request, res: Response) => {
  try {
    // ambil bobot kriteria
    const [criteriaRows] = await db.query(
      `SELECT criterion_id, weight FROM criteria_weights`
    );

    const criteriaWeights = (criteriaRows as any[]).reduce((acc, row) => {
      acc[row.criterion_id] = row.weight;
      return acc;
    }, {} as Record<number, number>);

    // ambil bobot alternatif
    const [altRows] = await db.query(
      `SELECT criterion_id, alternative_id, weight FROM alternative_weights`
    );

    // hitung skor global
    const scores: Record<number, number> = {};
    (altRows as any[]).forEach((row) => {
      const critWeight = criteriaWeights[row.criterion_id] || 0;
      scores[row.alternative_id] =
        (scores[row.alternative_id] || 0) + critWeight * row.weight;
    });

    // urutkan berdasarkan skor desc
    const sorted = Object.entries(scores)
      .map(([altId, score]) => ({
        alternative_id: parseInt(altId),
        final_score: parseFloat(score.toFixed(4)),
      }))
      .sort((a, b) => b.final_score - a.final_score);

    // bersihkan tabel lama
    await db.query(`DELETE FROM global_rankings`);

    // simpan ke global_rankings
    for (let i = 0; i < sorted.length; i++) {
      const { alternative_id, final_score } = sorted[i];
      await db.query(
        `INSERT INTO global_rankings (alternative_id, final_score, rank_order) VALUES (?, ?, ?)`,
        [alternative_id, final_score, i + 1]
      );
    }

    res.json({
      message: "Global ranking berhasil dihitung",
      rankings: sorted.map((r, i) => ({
        ...r,
        rank_order: i + 1,
      })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Gagal menghitung global ranking" });
  }
};

export const getRankingGlobal = async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string, 10) || 1;
  const pageSize = parseInt(req.query.pageSize as string, 10) || 10;
  const offset = (page - 1) * pageSize;

  try {
    const { data, totalRows, totalPages } = await getRankingPage(
      pageSize,
      offset
    );

    res.json({
      data,
      page,
      pageSize,
      totalRows,
      totalPages,
    });
  } catch (err) {
    console.error("Failed Get Ranking", err);
    res.status(500).json({ error: "Failed Get Ranking", err });
  }
};

export const removeRanking = async (req: Request, res: Response) => {
  const ids = req.body;

  if (!Array.isArray(ids)) {
    return res.status(400).json({ message: "Invalid request body" });
  }

  try {
    await deleteRanking(ids);
    res.json({ message: "Alternative deleted success" });
  } catch (err) {
    console.error("Error deleting alternative:", err);
    return res.status(500).json({ error: "Failed to delete candidate" });
  }
};
