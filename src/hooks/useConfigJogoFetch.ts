import { ConfigJogo } from "@/types/configJogo";

//mencionar nos 3 que usar localhost simplesmente é mais fácil
const BASE_URL = "http://localhost:3000";
const URL_API = `${BASE_URL}/configuracaoJogo`;

export function useConfigJogoFetch() {
  const obter = async (): Promise<ConfigJogo> => {
    const resposta = await fetch(URL_API);
    if (!resposta.ok) {
      throw new Error("Erro ao buscar configuração do jogo!");
    }
    return await resposta.json();
  };

  const atualizar = async (
    dados: Partial<Omit<ConfigJogo, "id">>
  ): Promise<ConfigJogo> => {
    const resposta = await fetch(URL_API, {
      method: "PATCH",
      body: JSON.stringify(dados),
      headers: {
        "Content-type": "application/json",
      },
    });

    if (!resposta.ok) {
      throw new Error("Erro ao salvar configuração do jogo!");
    }

    return await resposta.json();
  };

  return {
    obter,
    atualizar,
  };
}