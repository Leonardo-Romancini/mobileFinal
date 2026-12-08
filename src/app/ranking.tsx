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

//Definitivamente poderia ter um limite ou uma paginação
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
          <ActivityIndicator size="large" color="#10B981" />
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
                <View
                  style={[
                    styles.posicaoBadge,
                    destaqueTop3 && styles.posicaoBadgeDestaque,
                  ]}
                >
                  <Text
                    style={[
                      styles.posicaoTexto,
                      destaqueTop3 && styles.posicaoTextoDestaque,
                    ]}
                  >
                    #{posicao}
                  </Text>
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

//Sim tudo aqui foi feito com IA, eu não tenho olho pra arte e vou mencionar isso em todos
const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
    padding: 16,
    backgroundColor: "#050908",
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
    color: "#B8D4C8",
    fontSize: 16,
    marginTop: 40,
    textShadowColor: "rgba(0, 0, 0, 0.85)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(15, 36, 32, 0.86)",
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#2C5E52",
    gap: 12,
  },
  cardDestaque: {
    borderColor: "#10B981",
    backgroundColor: "rgba(21, 56, 49, 0.92)",
  },
  posicaoBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#091714",
    borderWidth: 1,
    borderColor: "#2C5E52",
    alignItems: "center",
    justifyContent: "center",
  },
  posicaoBadgeDestaque: {
    backgroundColor: "#10B981",
    borderColor: "#6EE7B7",
  },
  posicaoTexto: {
    color: "#F0FDF9",
    fontWeight: "700",
    fontSize: 14,
  },
  posicaoTextoDestaque: {
    color: "#05110D",
    fontWeight: "800",
  },
  info: {
    flex: 1,
    gap: 2,
  },
  nome: {
    fontSize: 16,
    fontWeight: "700",
    color: "#F0FDF9",
  },
  detalhes: {
    fontSize: 12,
    color: "#B8D4C8",
  },
  pontos: {
    fontSize: 17,
    fontWeight: "800",
    color: "#6EE7B7",
  },
  rodape: {
    gap: 10,
  },
  botaoPrimario: {
    backgroundColor: "#10B981",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#6EE7B7",
  },
  textoBotaoPrimario: {
    color: "#05110D",
    fontSize: 16,
    fontWeight: "800",
  },
  botaoSecundario: {
    backgroundColor: "rgba(15, 36, 32, 0.86)",
    paddingVertical: 13,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#2C5E52",
    alignItems: "center",
  },
  textoBotaoSecundario: {
    color: "#F0FDF9",
    fontSize: 15,
    fontWeight: "600",
  },
});