import { ModoJogo } from "./configJogo";

export interface RegistroRanking {
  id: string;
  nomeJogador: string;
  pontuacao: number;
  modoJogo: ModoJogo;
  data: string;
}