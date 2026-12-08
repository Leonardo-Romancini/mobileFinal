import { useConfigImagensAxios } from "@/hooks/useConfigImagensAxios";
import { useConfigJogoAxios } from "@/hooks/useConfigJogoAxios";
import { useRankingAxios } from "@/hooks/useRankingAxios";
import { ConfigImagem } from "@/types/configImagem";
import { ConfigJogo } from "@/types/configJogo";
import { resolverAudio } from "@/utils/audiosLocais";
import { resolverImagem } from "@/utils/imagensLocais";
import { useAudioPlayer } from "expo-audio";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

type FaseTela = "informando_nome" | "carregando" | "jogando" | "finalizando";
type EstadoRodada = "aguardando" | "visivel";

const JANELA_REACAO_MS = 1000;
const LIMITE_ERROS = 3;
const FUNDO_TELA = require("../../assets/images/background.png");

export default function JogoScreen() {
  const router = useRouter();
  const { obter: obterConfigJogo } = useConfigJogoAxios();
  const { listar: listarImagens } = useConfigImagensAxios();
  const { criar: criarRanking } = useRankingAxios();
  const player = useAudioPlayer(null);

  const [nomeJogador, setNomeJogador] = useState("");
  const [fase, setFase] = useState<FaseTela>("informando_nome");
  const [estadoRodada, setEstadoRodada] = useState<EstadoRodada>("aguardando");
  const [pausado, setPausado] = useState(false);

  const [config, setConfig] = useState<ConfigJogo | null>(null);
  const [imagensAtivas, setImagensAtivas] = useState<ConfigImagem[]>([]);
  const [imagemAtual, setImagemAtual] = useState<ConfigImagem | null>(null);

  const [pontuacao, setPontuacao] = useState(0);
  const [erros, setErros] = useState(0);
  const [aparicoes, setAparicoes] = useState(0);

  // Refs para evitar estado obsoleto dentro de setTimeout
  const configRef = useRef<ConfigJogo | null>(null);
  const imagensRef = useRef<ConfigImagem[]>([]);
  const estadoRodadaRef = useRef<EstadoRodada>("aguardando");
  const pausadoRef = useRef(false);
  const faseRef = useRef<FaseTela>("informando_nome");
  const pontuacaoRef = useRef(0);
  const errosRef = useRef(0);
  const aparicoesRef = useRef(0);

  const timeoutEsperaRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const timeoutReacaoRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const restanteEsperaMsRef = useRef<number | null>(null);
  const restanteReacaoMsRef = useRef<number | null>(null);
  const inicioTimerRef = useRef<number>(0);

  estadoRodadaRef.current = estadoRodada;
  pausadoRef.current = pausado;
  faseRef.current = fase;
  pontuacaoRef.current = pontuacao;
  errosRef.current = erros;
  aparicoesRef.current = aparicoes;

  const pararAudio = () => {
    try {
      player.pause();
      player.seekTo(0);
    } catch {
      // Ignora falhas se o player ainda não tiver fonte carregada
    }
  };

  const tocarEfeitoImagem = (item: ConfigImagem) => {
    const fonteAudio = resolverAudio(
      (item as ConfigImagem & { audioUrl?: string }).audioUrl
    );
    if (!fonteAudio) return;

    try {
      player.replace(fonteAudio);
      player.seekTo(0);
      player.play();
    } catch {
      // Não interrompe a rodada se o áudio falhar no dispositivo
    }
  };

  //desejo que nada no mundo precise de timers
  const limparTimers = () => {
    if (timeoutEsperaRef.current) {
      clearTimeout(timeoutEsperaRef.current);
      timeoutEsperaRef.current = null;
    }
    if (timeoutReacaoRef.current) {
      clearTimeout(timeoutReacaoRef.current);
      timeoutReacaoRef.current = null;
    }
  };

  //Não vai ter tela de game over .
  const finalizarPartida = async () => {
    if (faseRef.current === "finalizando") return;
    limparTimers();
    pararAudio();
    restanteEsperaMsRef.current = null;
    restanteReacaoMsRef.current = null;
    setPausado(false);
    pausadoRef.current = false;
    setImagemAtual(null);
    setFase("finalizando");
    faseRef.current = "finalizando";
    const modo = configRef.current?.modoJogo ?? "infinito";
    const nomeLimpo = nomeJogador.trim() || "Jogador";

    try {
      await criarRanking({
        nomeJogador: nomeLimpo,
        pontuacao: pontuacaoRef.current,
        modoJogo: modo,
        data: new Date().toISOString(),
      });
    } catch {
      Alert.alert(
        "Aviso",
        "Não foi possível salvar a pontuação no ranking agora."
      );
    } finally {
      router.replace("/ranking");
    }
  };

  const iniciarTimerReacao = (duracaoMs: number) => {
    if (timeoutReacaoRef.current) {
      clearTimeout(timeoutReacaoRef.current);
    }
    restanteReacaoMsRef.current = duracaoMs;
    inicioTimerRef.current = Date.now();

    timeoutReacaoRef.current = setTimeout(() => {
      restanteReacaoMsRef.current = null;
      if (faseRef.current !== "jogando" || pausadoRef.current) return;
      if (estadoRodadaRef.current !== "visivel") return;

      const novosErros = errosRef.current + 1;
      errosRef.current = novosErros;
      setErros(novosErros);
      setImagemAtual(null);
      setEstadoRodada("aguardando");
      estadoRodadaRef.current = "aguardando";

      if (novosErros >= LIMITE_ERROS) {
        finalizarPartida();
        return;
      }

      agendarProximaAparicao();
    }, duracaoMs);
  };

  const mostrarImagemAgora = () => {
    const pool = imagensRef.current;
    if (pool.length === 0) return;

    const indice = Math.floor(Math.random() * pool.length);
    const sorteada = pool[indice];

    const novaAparicao = aparicoesRef.current + 1;
    aparicoesRef.current = novaAparicao;
    setAparicoes(novaAparicao);

    setImagemAtual(sorteada);
    setEstadoRodada("visivel");
    estadoRodadaRef.current = "visivel";

    tocarEfeitoImagem(sorteada);
    iniciarTimerReacao(JANELA_REACAO_MS);
  };

  const iniciarTimerEspera = (duracaoMs: number) => {
    if (timeoutEsperaRef.current) {
      clearTimeout(timeoutEsperaRef.current);
    }
    restanteEsperaMsRef.current = duracaoMs;
    inicioTimerRef.current = Date.now();

    timeoutEsperaRef.current = setTimeout(() => {
      restanteEsperaMsRef.current = null;
      if (faseRef.current !== "jogando" || pausadoRef.current) return;
      mostrarImagemAgora();
    }, duracaoMs);
  };

  const agendarProximaAparicao = () => {
    limparTimers();
    restanteEsperaMsRef.current = null;
    restanteReacaoMsRef.current = null;

    const cfg = configRef.current;
    if (!cfg) return;

    if (
      cfg.modoJogo === "repeticoes" &&
      aparicoesRef.current >= cfg.repeticoes
    ) {
      finalizarPartida();
      return;
    }

    setImagemAtual(null);
    setEstadoRodada("aguardando");
    estadoRodadaRef.current = "aguardando";

    const maxMs = Math.max(500, cfg.tempoMaximoSegundos * 1000);
    const delayMs = Math.max(250, Math.random() * maxMs);
    iniciarTimerEspera(delayMs);
  };

  const confirmarNomeEIniciar = async () => {
    const nomeLimpo = nomeJogador.trim();
    if (!nomeLimpo) {
      Alert.alert("Atenção", "Digite seu nome para começar.");
      return;
    }

    limparTimers();
    setFase("carregando");
    faseRef.current = "carregando";
    setPontuacao(0);
    pontuacaoRef.current = 0;
    setErros(0);
    errosRef.current = 0;
    setAparicoes(0);
    aparicoesRef.current = 0;
    setPausado(false);
    pausadoRef.current = false;

    try {
      const [cfg, imgs] = await Promise.all([
        obterConfigJogo(),
        listarImagens(),
      ]);

      const habilitadas = imgs.filter((item) => item.habilitada);
      if (habilitadas.length === 0) {
        Alert.alert(
          "Sem imagens ativas",
          "Habilite ao menos uma imagem nas configurações antes de jogar."
        );
        setFase("informando_nome");
        faseRef.current = "informando_nome";
        return;
      }

      setConfig(cfg);
      configRef.current = cfg;
      setImagensAtivas(habilitadas);
      imagensRef.current = habilitadas;

      setFase("jogando");
      faseRef.current = "jogando";
      agendarProximaAparicao();
    } catch {
      Alert.alert("Erro", "Não foi possível carregar as configurações do jogo.");
      setFase("informando_nome");
      faseRef.current = "informando_nome";
    }
  };

  const pausarJogo = () => {
    if (faseRef.current !== "jogando" || pausadoRef.current) return;

    const decorrido = Date.now() - inicioTimerRef.current;
    if (
      estadoRodadaRef.current === "aguardando" &&
      restanteEsperaMsRef.current !== null
    ) {
      restanteEsperaMsRef.current = Math.max(
        100,
        restanteEsperaMsRef.current - decorrido
      );
    } else if (
      estadoRodadaRef.current === "visivel" &&
      restanteReacaoMsRef.current !== null
    ) {
      restanteReacaoMsRef.current = Math.max(
        100,
        restanteReacaoMsRef.current - decorrido
      );
    }

    limparTimers();
    pararAudio();
    setPausado(true);
    pausadoRef.current = true;
  };

  const retomarJogo = () => {
    if (faseRef.current !== "jogando" || !pausadoRef.current) return;

    setPausado(false);
    pausadoRef.current = false;

    if (estadoRodadaRef.current === "aguardando") {
      iniciarTimerEspera(restanteEsperaMsRef.current ?? 500);
    } else if (estadoRodadaRef.current === "visivel") {
      iniciarTimerReacao(restanteReacaoMsRef.current ?? JANELA_REACAO_MS);
    }
  };

  const aoTocarNaTela = () => {
    if (faseRef.current !== "jogando" || pausadoRef.current) return;
    if (estadoRodadaRef.current !== "visivel") return;

    if (timeoutReacaoRef.current) {
      clearTimeout(timeoutReacaoRef.current);
      timeoutReacaoRef.current = null;
    }
    restanteReacaoMsRef.current = null;

    const novaPontuacao = pontuacaoRef.current + 1;
    pontuacaoRef.current = novaPontuacao;
    setPontuacao(novaPontuacao);

    agendarProximaAparicao();
  };

  useEffect(() => {
    return () => {
      limparTimers();
      pararAudio();
    };
  }, []);

  const fonteImagemAtual = imagemAtual
    ? resolverImagem(imagemAtual.imagemUrl)
    : null;

  if (fase === "informando_nome") {
    return (
      <View style={styles.tela}>
        <Image
          source={FUNDO_TELA}
          style={styles.fundo}
          resizeMode="cover"
        />

        <View style={styles.nomeContainer}>
          <Text style={styles.tituloNome}>Quem vai jogar?</Text>
          <Text style={styles.subtituloNome}>
            Toque na tela em até 1 segundo sempre que uma imagem aparecer no
            centro. Você pode errar até {LIMITE_ERROS} vezes.
          </Text>

          <TextInput
            style={styles.inputNome}
            placeholder="Digite seu nome"
            placeholderTextColor="#6E8E82"
            value={nomeJogador}
            onChangeText={setNomeJogador}
            maxLength={24}
            autoFocus
          />

          <Pressable onPress={confirmarNomeEIniciar} style={styles.botaoConfirmar}>
            <Text style={styles.textoBotao}>Confirmar e começar</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  if (fase === "carregando" || fase === "finalizando") {
    return (
      <View style={styles.tela}>
        <Image
          source={FUNDO_TELA}
          style={styles.fundo}
          resizeMode="cover"
        />

        <View style={styles.centro}>
          <ActivityIndicator size="large" color="#10B981" />
          <Text style={styles.textoStatus}>
            {fase === "carregando"
              ? "Preparando partida..."
              : "Salvando no ranking..."}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.tela}>
      <Image
        source={FUNDO_TELA}
        style={styles.fundo}
        resizeMode="cover"
      />

      <View style={styles.jogoContainer}>
        <View style={styles.hud}>
          <Pressable onPress={pausarJogo} style={styles.botaoPausa}>
            <Text style={styles.textoPausa}>Pausar</Text>
          </Pressable>

          <View style={styles.placarDireita}>
            <Text style={styles.textoPontos}>Pontos: {pontuacao}</Text>
            <Text style={styles.textoErros}>
              Erros: {erros}/{LIMITE_ERROS}
            </Text>
            {config?.modoJogo === "repeticoes" && (
              <Text style={styles.textoRodada}>
                {aparicoes}/{config.repeticoes}
              </Text>
            )}
          </View>
        </View>

        <Pressable onPress={aoTocarNaTela} style={styles.arenaCompleta}>
          {estadoRodada === "visivel" && fonteImagemAtual ? (
            <Image
              source={fonteImagemAtual}
              style={styles.imagemCentral}
              resizeMode="contain"
            />
          ) : (
            <Text style={styles.textoAguardando}>Fique atento...</Text>
          )}
        </Pressable>

        <Modal visible={pausado} transparent animationType="fade">
          <View style={styles.modalFundo}>
            <View style={styles.modalCaixa}>
              <Text style={styles.modalTitulo}>Jogo pausado</Text>
              <Text style={styles.modalInfo}>
                Jogador: {nomeJogador.trim() || "Jogador"} • Pontos: {pontuacao}
              </Text>

              <Pressable onPress={retomarJogo} style={styles.botaoConfirmar}>
                <Text style={styles.textoBotao}>Continuar</Text>
              </Pressable>

              <Pressable
                onPress={finalizarPartida}
                style={styles.botaoEncerrar}
              >
                <Text style={styles.textoBotao}>Encerrar partida</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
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
    backgroundColor: "#050908",
  },
  fundo: {
    ...StyleSheet.absoluteFill,
    width: "100%",
    height: "100%",
  },
  centro: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  textoStatus: {
    fontSize: 16,
    color: "#E2F4EC",
    fontWeight: "600",
    textShadowColor: "rgba(0, 0, 0, 0.85)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  nomeContainer: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    padding: 24,
    gap: 14,
  },
  tituloNome: {
    fontSize: 26,
    fontWeight: "800",
    color: "#F0FDF9",
    textShadowColor: "rgba(0, 0, 0, 0.85)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  subtituloNome: {
    fontSize: 15,
    color: "#B8D4C8",
    lineHeight: 22,
    textShadowColor: "rgba(0, 0, 0, 0.85)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  inputNome: {
    backgroundColor: "rgba(15, 36, 32, 0.9)",
    borderWidth: 1,
    borderColor: "#2C5E52",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: "#F0FDF9",
  },
  botaoConfirmar: {
    backgroundColor: "#10B981",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#6EE7B7",
  },
  textoBotao: {
    color: "#05110D",
    fontSize: 16,
    fontWeight: "800",
  },
  jogoContainer: {
    flex: 1,
    width: "100%",
  },
  hud: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingTop: 48,
    paddingHorizontal: 16,
    paddingBottom: 12,
    zIndex: 10,
  },
  botaoPausa: {
    backgroundColor: "rgba(15, 36, 32, 0.88)",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#2C5E52",
  },
  textoPausa: {
    color: "#F0FDF9",
    fontWeight: "700",
    fontSize: 14,
  },
  placarDireita: {
    alignItems: "flex-end",
    gap: 2,
    backgroundColor: "rgba(5, 9, 8, 0.65)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(44, 94, 82, 0.6)",
  },
  textoPontos: {
    fontSize: 18,
    fontWeight: "800",
    color: "#F0FDF9",
  },
  textoErros: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FCA5A5",
  },
  textoRodada: {
    fontSize: 13,
    fontWeight: "600",
    color: "#A7C4B8",
  },
  arenaCompleta: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  imagemCentral: {
    width: 220,
    height: 220,
  },
  textoAguardando: {
    fontSize: 18,
    color: "#D9FFF2",
    fontWeight: "600",
    textShadowColor: "rgba(0, 0, 0, 0.85)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 5,
  },
  modalFundo: {
    flex: 1,
    backgroundColor: "rgba(5, 9, 8, 0.78)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  modalCaixa: {
    width: "100%",
    maxWidth: 340,
    backgroundColor: "#0F2420",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#2C5E52",
    padding: 20,
    gap: 12,
  },
  modalTitulo: {
    fontSize: 20,
    fontWeight: "800",
    color: "#F0FDF9",
    textAlign: "center",
  },
  modalInfo: {
    fontSize: 14,
    color: "#B8D4C8",
    textAlign: "center",
    marginBottom: 4,
  },
  botaoEncerrar: {
    backgroundColor: "#DC2626",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#FCA5A5",
  },
});