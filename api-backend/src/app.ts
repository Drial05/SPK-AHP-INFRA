import express from "express";
import cors from "cors";

import authRoutes from "./routes/authRoutes";

// AHP
import criteriaRoutes from "./routes/ahp/criteriaRoutes";
import alternativeRoutes from "./routes/ahp/alternativeRoutes";
import pairwiseRoutes from "./routes/ahp/pairwiseRoutes";
import rankingRoutes from "./routes/ahp/rankingRoutes";

const app = express();

app.use(cors());
app.use(express.json());

// Auth
app.use("/api/auth", authRoutes);

// AHP
app.use("/api/ahp/criteria", criteriaRoutes);
app.use("/api/ahp/alternative", alternativeRoutes);
app.use("/api/ahp/pairwise", pairwiseRoutes);
app.use("/api/ahp/ranking", rankingRoutes);

export default app;
