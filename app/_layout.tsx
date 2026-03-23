import AsyncStorage from "@react-native-async-storage/async-storage";
import { Stack, useRouter, useSegments } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { GameProvider } from "./context/GameContext";

export default function RootLayout() {
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const segments = useSegments();

  // Check if user is logged in
  useEffect(() => {
    const checkAuth = async () => {
      const token = await AsyncStorage.getItem("userLoggedIn");
      const inAuthGroup = segments[0] === "(auth)";

      if (!token && !inAuthGroup) {
        router.replace("/(auth)");
        return;
      } else if (token && inAuthGroup) {
        router.replace("/(tabs)");
        return;
      }
      setIsLoading(false);
    };
    checkAuth();
  }, [segments]);

  // Loading state
  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <GameProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          headerStyle: { backgroundColor: "#7498C2" },
          headerTintColor: "white",
        }}
      >
        <Stack.Screen name="(auth)/index" />
        <Stack.Screen name="(auth)/create-account" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="quiz" />
        <Stack.Screen
          name="tasks"
          options={{ headerShown: true, title: "Tasks" }}
        />
        <Stack.Screen
          name="shop"
          options={{ headerShown: true, title: "Shop" }}
        />
        <Stack.Screen
          name="random-event"
          options={{ headerShown: true, title: "Random-Event" }}
        />
      </Stack>
    </GameProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
