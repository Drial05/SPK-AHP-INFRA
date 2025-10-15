// src/types/index.d.ts

export interface Comparison {
  id?: number;
  criterion1: number;
  criterion2: number;
  value: number;
}

export interface Alternative {
  id?: number;
  name: string;
  description: string;
}

export interface Criteria {
  id: number;
  name: string;
  description: string;
}

interface AlternativePairwise {
  criterionId: number;
  alternativeId1: number;
  alternativeId2: number;
  value: number;
}

export interface Ranking {
  id?: number;
  alternative_name: string;
  final_score: number;
  rank_order: number;
}

export type PairwiseEntry = {
  alternative_id_1: number;
  alternative_id_2: number;
  value: number | string;
};

interface AlternativePairwise2 {
  criterion_id: number;
  alternative_id_1: number;
  alternative_id_2: number;
  value: number;
}
