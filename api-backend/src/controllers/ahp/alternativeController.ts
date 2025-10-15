import { Request, Response, RequestHandler } from "express";
import {
  getAlternatives,
  getAlternativePage,
  createAlternative,
  updateAlternative,
  deleteAlternative,
} from "../../models/ahp/alternativeModel";

export const getAlternative = async (req: Request, res: Response) => {
  try {
    const allAlternative = await getAlternatives();
    res.json(allAlternative);
  } catch (err) {
    console.error("Failed Get Alternative", err);
    res.status(500).json({ error: "Failed Get Alternative", err });
  }
};

export const getAlternativePagenition = async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string, 10) || 1;
  const pageSize = parseInt(req.query.pageSize as string, 10) || 10;
  const offset = (page - 1) * pageSize;
  try {
    const { data, totalRows, totalPages } = await getAlternativePage(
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
    console.error("Error fetching candidates:", err);
    return res.status(500).json({ error: "Failed to fetch candidates" });
  }
};

export const addAlternative = async (req: Request, res: Response) => {
  const { name, description } = req.body;

  if (!name) {
    return res.status(400).json({ error: "Name is required" });
  }

  try {
    const result = await createAlternative({ name, description });
    res.status(201).json({ message: "alternative created", result });
  } catch (err) {
    console.error("Error adding alternative:", err);
    return res.status(500).json({ error: "Failed to add alternative" });
  }
};

export const editAlternative = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, description } = req.body;

  try {
    const result = await updateAlternative(parseInt(id), name, description);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Alternative not found" });
    }

    res.json({ messgae: "Alternative updates", result });
  } catch (err) {
    console.error("Error editing alternative:", err);
    return res.status(500).json({ error: "Failed to edit alternative" });
  }
};

export const removeAlternative = async (req: Request, res: Response) => {
  const ids = req.body;

  if (!Array.isArray(ids)) {
    return res.status(400).json({ message: "Invalid request body" });
  }

  try {
    await deleteAlternative(ids);
    res.json({ message: "Alternative deleted success" });
  } catch (err) {
    console.error("Error deleting alternative:", err);
    return res.status(500).json({ error: "Failed to delete candidate" });
  }
};
