import { ConfigImagem } from "@/types/configImagem";

//mencionar nos 3 que usar localhost simplesmente é mais fácil
const BASE_URL = "http://localhost:3000";
const URL_API = `${BASE_URL}/configuracaoImagens`;

export function useConfigImagensFetch() {
  const listar = async (): Promise<ConfigImagem[]> => {
    const resposta = await fetch(URL_API);
    if (!resposta.ok) {
      throw new Error("Erro ao buscar configuração de imagens!");
    }
    return await resposta.json();
  };

  const obterPorId = async (id: string): Promise<ConfigImagem> => {
    const resposta = await fetch(`${URL_API}/${id}`);
    if (!resposta.ok) {
      throw new Error("Erro ao buscar imagem por ID!");
    }
    return await resposta.json();
  };

  const atualizarStatus = async (
    id: string,
    habilitada: boolean
  ): Promise<ConfigImagem> => {
    const resposta = await fetch(`${URL_API}/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ habilitada }),
      headers: {
        "Content-type": "application/json",
      },
    });

    if (!resposta.ok) {
      throw new Error("Erro ao atualizar status da imagem!");
    }

    return await resposta.json();
  };

  return {
    listar,
    obterPorId,
    atualizarStatus,
  };
}