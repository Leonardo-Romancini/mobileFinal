import { RegistroRanking } from "@/types/ranking";
import { api } from "@/utils/api";

const RECURSO_RANKING = "/ranking";

export function useRankingAxios() {
  const listar = async (): Promise<RegistroRanking[]> => {
    const { data } = await api.get<RegistroRanking[]>(RECURSO_RANKING);
    return data.sort((a, b) => b.pontuacao - a.pontuacao);
  };

  const criar = async (
    registro: Omit<RegistroRanking, "id">
  ): Promise<RegistroRanking> => {
    const { data } = await api.post<RegistroRanking>(RECURSO_RANKING, registro);
    return data;
  };

  return {
    listar,
    criar,
  };
}