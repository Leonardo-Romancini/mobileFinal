import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

//Não foi exatamente tudo mas as cores definitivamente foram escolhidas por IA
export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: "#12161C" },
          headerTintColor: "#F1F5F9",
          headerTitleStyle: { fontWeight: "700" },
          contentStyle: { backgroundColor: "#090B0E" },
        }}
      >
        <Stack.Screen
          name="index"
          options={{ title: "Início", headerShown: false }}
        />
        <Stack.Screen
          name="config"
          options={{ title: "Configurações" }}
        />
        <Stack.Screen
          name="jogo"
          options={{ title: "Jogo", headerShown: false }}
        />
        <Stack.Screen
          name="ranking"
          options={{ title: "Ranking" }}
        />
      </Stack>
    </>
  );
}