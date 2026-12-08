import { ConfigImagem } from "@/types/configImagem";
import { api } from "@/utils/api";

const RECURSO_IMAGENS = "/configuracaoImagens";

export function useConfigImagensAxios() {
  const listar = async (): Promise<ConfigImagem[]> => {
    const { data } = await api.get<ConfigImagem[]>(RECURSO_IMAGENS);
    return data;
  };

  const obterPorId = async (id: string): Promise<ConfigImagem> => {
    const { data } = await api.get<ConfigImagem>(`${RECURSO_IMAGENS}/${id}`);
    return data;
  };

  const atualizarStatus = async (
    id: string,
    habilitada: boolean
  ): Promise<ConfigImagem> => {
    const { data } = await api.patch<ConfigImagem>(`${RECURSO_IMAGENS}/${id}`, {
      habilitada,
    });
    return data;
  };

  return {
    listar,
    obterPorId,
    atualizarStatus,
  };
}