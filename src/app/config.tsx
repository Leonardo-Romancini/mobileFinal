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

export default function ConfiguracaoScreen() {
    const { obter: obterConfigJogo, atualizar: atualizarConfigJogo } =
        useConfigJogoFetch();
    const { listar: listarImagens, atualizarStatus } = useConfigImagensFetch();

    const [configOriginal, setConfigOriginal] = useState<ConfigJogo | null>(null);
    const [configRascunho, setConfigRascunho] = useState<ConfigJogo | null>(null);
    const [repeticoesTexto, setRepeticoesTexto] = useState("10");

    const [imagensOriginais, setImagensOriginais] = useState<ConfigImagem[]>([]);
    const [imagensRascunho, setImagensRascunho] = useState<ConfigImagem[]>([]);
    const [salvando, setSalvando] = useState(false);

    const carregarTudo = async () => {
        const [cfg, imgs] = await Promise.all([obterConfigJogo(), listarImagens()]);
        setConfigOriginal(cfg);
        setConfigRascunho(cfg);
        setRepeticoesTexto(String(cfg.repeticoes));
        setImagensOriginais(imgs);
        setImagensRascunho(imgs);
    };

    useEffect(() => {
        carregarTudo().catch(() => {
            Alert.alert("Erro", "Não foi possível carregar as configurações.");
        });
    }, []);

    const alterarTempo = (texto: string) => {
        if (!configRascunho) return;
        const somenteNumeros = texto.replace(/[^0-9]/g, "");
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

    const configMudou = useMemo(() => {
        if (!configOriginal || !configRascunho) return false;
        return JSON.stringify(configOriginal) !== JSON.stringify(configRascunho);
    }, [configOriginal, configRascunho]);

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
        if (!configRascunho || !haAlteracoes) return;

        if (configRascunho.tempoMaximoSegundos <= 0) {
            Alert.alert("Atenção", "Informe um tempo máximo maior que 0 segundo.");
            return;
        }

        if (
            configRascunho.modoJogo === "repeticoes" &&
            configRascunho.repeticoes <= 0
        ) {
            Alert.alert("Atenção", "Informe um número de repetições válido.");
            return;
        }

        setSalvando(true);
        try {
            const promessas: Promise<unknown>[] = [];

            if (configMudou) {
                const { id: _id, ...payloadConfig } = configRascunho;
                promessas.push(atualizarConfigJogo(payloadConfig));
            }

            for (const img of imagensAlteradas) {
                promessas.push(atualizarStatus(img.id, img.habilitada));
            }

            await Promise.all(promessas);

            setConfigOriginal(configRascunho);
            setRepeticoesTexto(String(configRascunho.repeticoes));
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
            <View style={styles.container}>
                <Text>Carregando configurações...</Text>
            </View>
        );
    }

    return (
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
                            value={String(configRascunho.tempoMaximoSegundos)}
                            onChangeText={alterarTempo}
                            placeholder="Ex.: 5"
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
                <Text style={styles.textoBotao}>
                    {salvando ? "Salvando..." : "Confirmar alterações"}
                </Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        gap: 12,
    },
    secaoGeral: {
        gap: 8,
        marginBottom: 8,
    },
    tituloSecao: {
        fontSize: 18,
        fontWeight: "700",
    },
    espacoTopo: {
        marginTop: 12,
    },
    rotulo: {
        fontSize: 14,
        fontWeight: "600",
    },
    input: {
        borderWidth: 1,
        borderColor: "#CBD5E1",
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 16,
        backgroundColor: "#FFFFFF",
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
        borderColor: "#CBD5E1",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
    },
    modoBotaoAtivo: {
        backgroundColor: "#2563EB",
        borderColor: "#2563EB",
    },
    modoTexto: {
        fontSize: 15,
        fontWeight: "600",
        color: "#0F172A",
    },
    modoTextoAtivo: {
        color: "#FFFFFF",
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
    },
    thumb: {
        width: 48,
        height: 48,
        borderRadius: 6,
    },
    tituloImagem: {
        flex: 1,
        fontSize: 16,
    },
    botaoConfirmar: {
        backgroundColor: "#2563EB",
        padding: 14,
        borderRadius: 8,
        alignItems: "center",
    },
    botaoDesabilitado: {
        backgroundColor: "#94A3B8",
    },
    textoBotao: {
        color: "#FFFFFF",
        fontWeight: "700",
        fontSize: 16,
    },
});