import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: "#F8FAFC" },
          headerTintColor: "#0F172A",
          headerTitleStyle: { fontWeight: "700" },
          contentStyle: { backgroundColor: "#F8FAFC" },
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