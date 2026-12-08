import { useRouter } from "expo-router";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

const FUNDO_INICIAL = require("../../assets/images/background.png");

//tive pesadelos por causa disso

export default function Index() {
  const router = useRouter();

  const irParaJogo = () => {
    router.push("/jogo");
  };

  const irParaConfig = () => {
    router.push("/config");
  };

  const irParaRanking = () => {
    router.push("/ranking");
  };

  return (
    <View style={styles.tela}>
      <Image
        source={FUNDO_INICIAL}
        style={styles.fundo}
        resizeMode="cover"
      />

      <View style={styles.conteudo}>
        <View style={styles.cabecalho}>
          <Text style={styles.titulo}>Clicker-Aterrorizante-Assustador-e-Assombroso</Text>
          <Text style={styles.subtitulo}>
            Clique na imagem dentro de 1 segundo para pontuar
          </Text>
        </View>

        <View style={styles.acoes}>
          <Pressable onPress={irParaJogo} style={styles.botaoPrimario}>
            <Text style={styles.textoBotaoPrimario}>Iniciar jogo</Text>
          </Pressable>

          <Pressable onPress={irParaConfig} style={styles.botaoSecundario}>
            <Text style={styles.textoBotaoSecundario}>Configurações</Text>
          </Pressable>

          <Pressable onPress={irParaRanking} style={styles.botaoSecundario}>
            <Text style={styles.textoBotaoSecundario}>Ranking</Text>
          </Pressable>
        </View>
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
  conteudo: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 36,
  },
  cabecalho: {
    width: "100%",
    alignItems: "center",
    gap: 8,
  },
  titulo: {
    fontSize: 32,
    fontWeight: "800",
    color: "#F0FDF9",
    textAlign: "center",
    textShadowColor: "rgba(0, 0, 0, 0.85)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  subtitulo: {
    fontSize: 15,
    color: "#B8D4C8",
    textAlign: "center",
    textShadowColor: "rgba(0, 0, 0, 0.85)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  acoes: {
    width: "100%",
    maxWidth: 320,
    gap: 14,
  },
  botaoPrimario: {
    backgroundColor: "#10B981",
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#6EE7B7",
  },
  textoBotaoPrimario: {
    color: "#05110D",
    fontSize: 17,
    fontWeight: "800",
  },
  botaoSecundario: {
    backgroundColor: "rgba(15, 36, 32, 0.86)",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#2C5E52",
    alignItems: "center",
  },
  textoBotaoSecundario: {
    color: "#F0FDF9",
    fontSize: 16,
    fontWeight: "600",
  },
});