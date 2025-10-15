import { Router } from "express";
import {
  analyzeAlternative,
  analyzeAlternativeDebug,
  analyzeCriteria,
  getDataPairwiseAlternative,
  getDataPairwiseCriteria,
  importPairwiseAlternative,
  importPairwiseAlternativeMultiSheet,
  insertAlternativePairwise,
} from "../../controllers/ahp/pairwiseController";

const router = Router();

router.post("/criteria", analyzeCriteria);
router.get("/criteria", getDataPairwiseCriteria);

router.post("/pairwise-alternatives", insertAlternativePairwise);
router.post("/analyze-alternative", analyzeAlternative);
router.get("/analyze-alternative-debug", analyzeAlternativeDebug);
router.get("/alternative", getDataPairwiseAlternative);
router.post("/import-alternative", importPairwiseAlternative);
router.post(
  "/import-alternative-multisheet",
  importPairwiseAlternativeMultiSheet
);

export default router;
