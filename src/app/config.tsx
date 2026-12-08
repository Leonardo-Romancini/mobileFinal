import { useConfigImagensFetch } from "@/hooks/useConfigImagensFetch";
import { useConfigJogoFetch } from "@/hooks/useConfigJogoFetch";
import { ConfigImagem } from "@/types/configImagem";
import { ConfigJogo, ModoJogo } from "@/types/configJogo";
import { resolverImagem } from "@/utils/imagensLocais";
import { useEffect, useMemo, useState } from "react";
import {
    Alert,
    FlatList,
    Image,
    Pressable,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    View,
} from "react-native";

const FUNDO_CONFIG = require("../../assets/images/configback.jpg");

export default function ConfiguracaoScreen() {
  const { obter: obterConfigJogo, atualizar: atualizarConfigJogo } =
    useConfigJogoFetch();
  const { listar: listarImagens, atualizarStatus } = useConfigImagensFetch();

  const [configOriginal, setConfigOriginal] = useState<ConfigJogo | null>(null);
  const [configRascunho, setConfigRascunho] = useState<ConfigJogo | null>(null);
  const [tempoMaximoTexto, setTempoMaximoTexto] = useState("5");
  const [repeticoesTexto, setRepeticoesTexto] = useState("10");

  const [imagensOriginais, setImagensOriginais] = useState<ConfigImagem[]>([]);
  const [imagensRascunho, setImagensRascunho] = useState<ConfigImagem[]>([]);
  const [salvando, setSalvando] = useState(false);

  const carregarTudo = async () => {
    const [confg, imgs] = await Promise.all([obterConfigJogo(), listarImagens()]);
    setConfigOriginal(confg);
    setConfigRascunho(confg);
    setTempoMaximoTexto(String(confg.tempoMaximoSegundos));
    setRepeticoesTexto(String(confg.repeticoes));
    setImagensOriginais(imgs);
    setImagensRascunho(imgs);
  };

  useEffect(() => {
    carregarTudo().catch(() => {
      Alert.alert("Erro", "Não foi possível carregar as configurações.");
    });
  }, []);

  //de alguma forma sempre que tento usar ... em qualquer projeto tudo demora muito mais para funcionar
  const alterarTempo = (texto: string) => {
    if (!configRascunho) return;
    const somenteNumeros = texto.replace(/[^0-9]/g, "");
    setTempoMaximoTexto(somenteNumeros);
    const valor = somenteNumeros === "" ? 0 : Number(somenteNumeros);
    setConfigRascunho({ ...configRascunho, tempoMaximoSegundos: valor });
  };

  const alterarModo = (modo: ModoJogo) => {
    if (!configRascunho) return;
    setConfigRascunho({ ...configRascunho, modoJogo: modo });
  };

  const alterarRepeticoes = (texto: string) => {
    if (!configRascunho) return;
    const somenteNumeros = texto.replace(/[^0-9]/g, "");
    setRepeticoesTexto(somenteNumeros);
    const valor = somenteNumeros === "" ? 1 : Math.max(1, Number(somenteNumeros));
    setConfigRascunho({ ...configRascunho, repeticoes: valor });
  };

  const alternarImagem = (id: string) => {
    setImagensRascunho((estadoAtual) =>
      estadoAtual.map((item) =>
        item.id === id ? { ...item, habilitada: !item.habilitada } : item
      )
    );
  };

  //foi IA que explanou esse useMemo e é bem conveniente 
  const configNormalizada = useMemo(() => {
    if (!configRascunho) return null;
    const tempoAjustado =
      tempoMaximoTexto === "" || configRascunho.tempoMaximoSegundos <= 0 ? 1 : configRascunho.tempoMaximoSegundos;
    const repeticoesAjustadas =
      repeticoesTexto === "" || configRascunho.repeticoes <= 0 ? 1 : configRascunho.repeticoes;
    return {
      ...configRascunho,
      tempoMaximoSegundos: tempoAjustado,
      repeticoes: repeticoesAjustadas,
    };
  }, [configRascunho, tempoMaximoTexto, repeticoesTexto]);

  const configMudou = useMemo(() => {
    if (!configOriginal || !configNormalizada) return false;
    return JSON.stringify(configOriginal) !== JSON.stringify(configNormalizada);
  }, [configOriginal, configNormalizada]);

  const imagensAlteradas = useMemo(() => {
    return imagensRascunho.filter((itemRascunho) => {
      const original = imagensOriginais.find(
        (item) => item.id === itemRascunho.id
      );
      return original && original.habilitada !== itemRascunho.habilitada;
    });
  }, [imagensOriginais, imagensRascunho]);

  const haAlteracoes = configMudou || imagensAlteradas.length > 0;

  const confirmarAlteracoes = async () => {
    if (!configNormalizada || !haAlteracoes) return;
    setSalvando(true);
    try {
      const promessas: Promise<unknown>[] = [];
      if (configMudou) {
        const { id: _id, ...payloadConfig } = configNormalizada;
        promessas.push(atualizarConfigJogo(payloadConfig));
      }
      for (const img of imagensAlteradas) {
        promessas.push(atualizarStatus(img.id, img.habilitada));
      }
      await Promise.all(promessas);
      setConfigOriginal(configNormalizada);
      setConfigRascunho(configNormalizada);
      setTempoMaximoTexto(String(configNormalizada.tempoMaximoSegundos));
      setRepeticoesTexto(String(configNormalizada.repeticoes));
      setImagensOriginais(imagensRascunho);
      Alert.alert("Sucesso", "Configurações salvas no api.json!");
    } catch {
      Alert.alert("Erro", "Falha ao salvar as alterações.");
    } finally {
      setSalvando(false);
    }
  };

  if (!configRascunho) {
    return (
      <View style={styles.tela}>
        <Image
          source={FUNDO_CONFIG}
          style={styles.fundo}
          resizeMode="cover"
        />

        <View style={styles.container}>
          <Text style={styles.textoCarregando}>Carregando configurações...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.tela}>
      <Image
        source={FUNDO_CONFIG}
        style={styles.fundo}
        resizeMode="cover"
      />

      <View style={styles.container}>
        <FlatList
          data={imagensRascunho}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={
            <View style={styles.secaoGeral}>
              <Text style={styles.tituloSecao}>Configuração geral</Text>

              <Text style={styles.rotulo}>
                Tempo máximo entre aparições (segundos)
              </Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={tempoMaximoTexto}
                onChangeText={alterarTempo}
                placeholder="Ex.: 5"
                placeholderTextColor="#71717A"
              />

              <Text style={styles.rotulo}>Modo de jogo</Text>
              <View style={styles.modoLinha}>
                <Pressable
                  onPress={() => alterarModo("repeticoes")}
                  style={[
                    styles.modoBotao,
                    configRascunho.modoJogo === "repeticoes" &&
                      styles.modoBotaoAtivo,
                  ]}
                >
                  <Text
                    style={[
                      styles.modoTexto,
                      configRascunho.modoJogo === "repeticoes" &&
                        styles.modoTextoAtivo,
                    ]}
                  >
                    Repetições
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => alterarModo("infinito")}
                  style={[
                    styles.modoBotao,
                    configRascunho.modoJogo === "infinito" &&
                      styles.modoBotaoAtivo,
                  ]}
                >
                  <Text
                    style={[
                      styles.modoTexto,
                      configRascunho.modoJogo === "infinito" &&
                        styles.modoTextoAtivo,
                    ]}
                  >
                    Infinito
                  </Text>
                </Pressable>
              </View>

              {configRascunho.modoJogo === "repeticoes" && (
                <View style={styles.campoRepeticoes}>
                  <Text style={styles.rotulo}>Número de repetições</Text>
                  <TextInput
                    style={styles.input}
                    keyboardType="numeric"
                    value={repeticoesTexto}
                    onChangeText={alterarRepeticoes}
                    placeholder="Ex.: 10"
                    placeholderTextColor="#71717A"
                  />
                </View>
              )}

              <Text style={[styles.tituloSecao, styles.espacoTopo]}>
                Imagens disponíveis
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const fonteImagem = resolverImagem(item.imagemUrl);
            console.log("item.imagemUrl:", JSON.stringify(item.imagemUrl));
            console.log("resolvida:", resolverImagem(item.imagemUrl));
            return (
              <View style={styles.linhaImagem}>
                {fonteImagem ? (
                  <Image source={fonteImagem} style={styles.thumb} />
                ) : (
                  <View style={styles.thumb} />
                )}
                <Text style={styles.tituloImagem}>{item.titulo}</Text>
                <Switch
                  value={item.habilitada}
                  onValueChange={() => alternarImagem(item.id)}
                  trackColor={{ false: "#3F3F46", true: "#71717A" }}
                  thumbColor={item.habilitada ? "#F4F4F5" : "#A1A1AA"}
                />
              </View>
            );
          }}
        />

        <Pressable
          onPress={confirmarAlteracoes}
          disabled={!haAlteracoes || salvando}
          style={[
            styles.botaoConfirmar,
            (!haAlteracoes || salvando) && styles.botaoDesabilitado,
          ]}
        >
          <Text
            style={[
              styles.textoBotao,
              (!haAlteracoes || salvando) && styles.textoBotaoDesabilitado,
            ]}
          >
            {salvando ? "Salvando..." : "Confirmar alterações"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

//Sim tudo aqui foi feito com IA, eu não tenho olho pra arte e vou mencionar isso em todos
const styles = StyleSheet.create({
  tela: {
    flex: 1,
    width: "100%",
    height: "100%",
    backgroundColor: "#090A0C",
  },
  fundo: {
    ...StyleSheet.absoluteFill,
    width: "100%",
    height: "100%",
  },
  container: {
    flex: 1,
    width: "100%",
    padding: 16,
    gap: 12,
  },
  textoCarregando: {
    color: "#E4E4E7",
    fontSize: 16,
    fontWeight: "600",
    textShadowColor: "rgba(0, 0, 0, 0.85)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  secaoGeral: {
    gap: 8,
    marginBottom: 8,
  },
  tituloSecao: {
    fontSize: 18,
    fontWeight: "700",
    color: "#F4F4F5",
    textShadowColor: "rgba(0, 0, 0, 0.85)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  espacoTopo: {
    marginTop: 12,
  },
  rotulo: {
    fontSize: 14,
    fontWeight: "600",
    color: "#D4D4D8",
    textShadowColor: "rgba(0, 0, 0, 0.85)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: "#52525B",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: "rgba(24, 24, 27, 0.88)",
    color: "#F4F4F5",
  },
  modoLinha: {
    flexDirection: "row",
    gap: 10,
  },
  modoBotao: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#52525B",
    alignItems: "center",
    backgroundColor: "rgba(24, 24, 27, 0.88)",
  },
  modoBotaoAtivo: {
    backgroundColor: "#E4E4E7",
    borderColor: "#F4F4F5",
  },
  modoTexto: {
    fontSize: 15,
    fontWeight: "600",
    color: "#E4E4E7",
  },
  modoTextoAtivo: {
    color: "#090A0C",
    fontWeight: "700",
  },
  campoRepeticoes: {
    gap: 6,
    marginTop: 4,
  },
  linhaImagem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginBottom: 6,
    borderRadius: 8,
    backgroundColor: "rgba(20, 21, 24, 0.82)",
    borderWidth: 1,
    borderColor: "rgba(113, 113, 122, 0.45)",
  },
  thumb: {
    width: 48,
    height: 48,
    borderRadius: 6,
    backgroundColor: "#27272A",
  },
  tituloImagem: {
    flex: 1,
    fontSize: 16,
    color: "#F4F4F5",
    fontWeight: "500",
  },
  botaoConfirmar: {
    backgroundColor: "#E4E4E7",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#F4F4F5",
  },
  botaoDesabilitado: {
    backgroundColor: "rgba(39, 39, 42, 0.85)",
    borderColor: "#3F3F46",
  },
  textoBotao: {
    color: "#090A0C",
    fontWeight: "700",
    fontSize: 16,
  },
  textoBotaoDesabilitado: {
    color: "#71717A",
  },
});