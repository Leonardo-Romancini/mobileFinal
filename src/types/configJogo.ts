export type ModoJogo = "repeticoes" | "infinito";

export interface ConfigJogo {
  id: string;
  tempoMaximoSegundos: number;
  modoJogo: ModoJogo;
  repeticoes: number;
}