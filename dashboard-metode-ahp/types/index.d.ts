export type Criteria = {
  id: number;
  name: string;
  description: string;
};

export type Alternative = {
  id: number;
  name: string;
  description: string;
};

interface PairwiseMatrix {
  [alt1Id: number]: {
    [alt2Id: number]: string; // simpan string supaya pecahan bisa tampil
  };
}

interface AllPairwise {
  [criterionId: number]: PairwiseMatrix;
}

interface ComparisonMatrix {
  [criterionId: number]: {
    [alternativeId: number]: number;
  };
}
