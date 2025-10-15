import { Router } from "express";
import {
  calculateGlobalRanking,
  getRankingGlobal,
  removeRanking,
} from "../../controllers/ahp/rankingController";

const router = Router();

router.post("/calculate", calculateGlobalRanking);
router.get("/", getRankingGlobal);
router.delete("/", removeRanking);

export default router;
