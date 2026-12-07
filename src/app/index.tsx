import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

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
    <View style={styles.container}>
      <View style={styles.cabecalho}>
        <Text style={styles.titulo}>Pura-Adrenalina-E-Intensidade-Clicker</Text>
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
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 36,
    backgroundColor: "#F8FAFC",
  },
  cabecalho: {
    alignItems: "center",
    gap: 8,
  },
  titulo: {
    fontSize: 32,
    fontWeight: "800",
    color: "#0F172A",
    textAlign: "center",
  },
  subtitulo: {
    fontSize: 15,
    color: "#475569",
    textAlign: "center",
  },
  acoes: {
    width: "100%",
    maxWidth: 320,
    gap: 14,
  },
  botaoPrimario: {
    backgroundColor: "#2563EB",
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: "center",
  },
  textoBotaoPrimario: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
  },
  botaoSecundario: {
    backgroundColor: "#FFFFFF",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    alignItems: "center",
  },
  textoBotaoSecundario: {
    color: "#0F172A",
    fontSize: 16,
    fontWeight: "600",
  },
});