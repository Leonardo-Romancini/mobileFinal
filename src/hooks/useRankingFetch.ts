import { RegistroRanking } from "@/types/ranking";

//mencionar nos 3 que usar localhost simplesmente é mais fácil
const BASE_URL = "http://localhost:3000";
const URL_API = `${BASE_URL}/ranking`;

export function useRankingFetch() {
  const listar = async (): Promise<RegistroRanking[]> => {
    const resposta = await fetch(URL_API);
    if (!resposta.ok) {
      throw new Error("Erro ao carregar o ranking!");
    }

    const dados: RegistroRanking[] = await resposta.json();
    return dados.sort((a, b) => b.pontuacao - a.pontuacao);
  };

  const criar = async (
    registro: Omit<RegistroRanking, "id">
  ): Promise<RegistroRanking> => {
    const resposta = await fetch(URL_API, {
      method: "POST",
      body: JSON.stringify(registro),
      headers: {
        "Content-type": "application/json",
      },
    });

    if (!resposta.ok) {
      throw new Error("Erro ao salvar pontuação no ranking!");
    }

    return await resposta.json();
  };

  return {
    listar,
    criar,
  };
}