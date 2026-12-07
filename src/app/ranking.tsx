import { useRankingFetch } from "@/hooks/useRankingFetch";
import { RegistroRanking } from "@/types/ranking";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

export default function RankingScreen() {
  const router = useRouter();
  const { listar } = useRankingFetch();

  const [registros, setRegistros] = useState<RegistroRanking[]>([]);
  const [carregando, setCarregando] = useState(true);

  const carregarRanking = async () => {
    setCarregando(true);
    try {
      const dados = await listar();
      setRegistros(dados);
    } catch {
      Alert.alert("Erro", "Não foi possível carregar o ranking.");
    } finally {
      setCarregando(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      carregarRanking();
    }, [])
  );

  const formatarData = (iso: string) => {
    const data = new Date(iso);
    if (Number.isNaN(data.getTime())) return "";
    return data.toLocaleDateString("pt-BR");
  };

  return (
    <View style={styles.container}>
      {carregando ? (
        <View style={styles.centro}>
          <ActivityIndicator size="large" color="#2563EB" />
        </View>
      ) : (
        <FlatList
          data={registros}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.lista}
          ListEmptyComponent={
            <Text style={styles.vazio}>
              Nenhuma pontuação registrada ainda.
            </Text>
          }
          renderItem={({ item, index }) => {
            const posicao = index + 1;
            const destaqueTop3 = posicao <= 3;

            return (
              <View
                style={[styles.card, destaqueTop3 && styles.cardDestaque]}
              >
                <View style={styles.posicaoBadge}>
                  <Text style={styles.posicaoTexto}>#{posicao}</Text>
                </View>

                <View style={styles.info}>
                  <Text style={styles.nome}>{item.nomeJogador}</Text>
                  <Text style={styles.detalhes}>
                    Modo:{" "}
                    {item.modoJogo === "infinito" ? "Infinito" : "Repetições"}
                    {item.data ? ` • ${formatarData(item.data)}` : ""}
                  </Text>
                </View>

                <Text style={styles.pontos}>{item.pontuacao} pts</Text>
              </View>
            );
          }}
        />
      )}

      <View style={styles.rodape}>
        <Pressable
          onPress={() => router.replace("/jogo")}
          style={styles.botaoPrimario}
        >
          <Text style={styles.textoBotaoPrimario}>Jogar novamente</Text>
        </Pressable>

        <Pressable
          onPress={() => router.replace("/")}
          style={styles.botaoSecundario}
        >
          <Text style={styles.textoBotaoSecundario}>Voltar ao início</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#F8FAFC",
    gap: 16,
  },
  centro: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  lista: {
    gap: 10,
    paddingBottom: 12,
  },
  vazio: {
    textAlign: "center",
    color: "#64748B",
    fontSize: 16,
    marginTop: 40,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 12,
  },
  cardDestaque: {
    borderColor: "#93C5FD",
    backgroundColor: "#EFF6FF",
  },
  posicaoBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#2563EB",
    alignItems: "center",
    justifyContent: "center",
  },
  posicaoTexto: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  nome: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
  },
  detalhes: {
    fontSize: 12,
    color: "#475569",
  },
  pontos: {
    fontSize: 17,
    fontWeight: "800",
    color: "#1D4ED8",
  },
  rodape: {
    gap: 10,
  },
  botaoPrimario: {
    backgroundColor: "#2563EB",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  textoBotaoPrimario: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  botaoSecundario: {
    backgroundColor: "#FFFFFF",
    paddingVertical: 13,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    alignItems: "center",
  },
  textoBotaoSecundario: {
    color: "#0F172A",
    fontSize: 15,
    fontWeight: "600",
  },
});