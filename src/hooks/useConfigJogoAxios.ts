import { ConfigJogo } from "@/types/configJogo";
import { api } from "@/utils/api";

const RECURSO_CONFIG_JOGO = "/configuracaoJogo";

export function useConfigJogoAxios() {
  const obter = async (): Promise<ConfigJogo> => {
    const { data } = await api.get<ConfigJogo>(RECURSO_CONFIG_JOGO);
    return data;
  };

  const atualizar = async (
    dados: Partial<Omit<ConfigJogo, "id">>
  ): Promise<ConfigJogo> => {
    const { data } = await api.patch<ConfigJogo>(RECURSO_CONFIG_JOGO, dados);
    return data;
  };

  return {
    obter,
    atualizar,
  };
}