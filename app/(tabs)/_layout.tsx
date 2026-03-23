/**
 * References used:
 * - Javascript tabs:
 *   https://docs.expo.dev/router/advanced/tabs/
 */

import { Ionicons } from "@expo/vector-icons";
import { Tabs, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useGame } from "../context/GameContext";

export default function TabLayout() {
  const router = useRouter();
  const { coins, hasUnclaimedTasks, randomEvent } = useGame();

  const [timer, setTimer] = useState(Date.now());

  // Timer counts down every second
  useEffect(() => {
    const timerCountdown = setInterval(() => {
      setTimer(Date.now());
    }, 1000);
    return () => clearInterval(timerCountdown);
  }, []);

  // Last 10 seconds (to turn red)
  const isExpiring =
    randomEvent?.expiresAt && randomEvent.expiresAt - timer <= 10 * 1000;

  const getTimeLeft = () => {
    if (!randomEvent?.expiresAt) return "";

    const diff = Math.max(0, randomEvent.expiresAt - timer);

    const totalSeconds = Math.floor(diff / 1000);

    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: "#749BC2" },
        headerTitleStyle: { color: "white" },
        tabBarActiveTintColor: "white",
        tabBarInactiveTintColor: "black",
        tabBarStyle: { backgroundColor: "#749BC2" },
      }}
    >
      {/* Key feature 1: Virtual village */}
      <Tabs.Screen
        name="index"
        options={{
          title: "Virtual Village",
          headerRight: () => (
            <View style={styles.headerActions}>
              {/* Random Event (shown only when active) */}
              {randomEvent?.active && (
                <TouchableOpacity
                  onPress={() => router.push("/random-event")}
                  style={styles.buttonContainer}
                >
                  <Ionicons name="time-outline" size={20} color="white" />
                  <Text
                    style={[
                      styles.buttonText,
                      isExpiring ? styles.expiringText : null,
                    ]}
                  >
                    {getTimeLeft()}
                  </Text>
                </TouchableOpacity>
              )}

              {/* Tasks */}
              <TouchableOpacity
                onPress={() => router.push("/tasks")}
                style={styles.headerButton}
              >
                <Ionicons name="checkbox-outline" size={20} color="white" />
                {/* Unclaimed Badge */}
                {hasUnclaimedTasks ? <View style={styles.badge} /> : null}
              </TouchableOpacity>

              {/* Shop */}
              <TouchableOpacity
                onPress={() => router.push("/shop")}
                style={styles.buttonContainer}
              >
                <Ionicons name="cart-outline" size={20} color="white" />
                {/* Total Coins */}
                <Text style={styles.buttonText}>🪙 {coins}</Text>
              </TouchableOpacity>
            </View>
          ),

          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" color={color} size={size} />
          ),
        }}
      />

      {/* Key feature 2: Map */}
      <Tabs.Screen
        name="map"
        options={{
          title: "Map",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="map-outline" color={color} size={size} />
          ),
        }}
      />

      {/* Key feature 3: Resource hub */}
      <Tabs.Screen
        name="resource"
        options={{
          title: "Resource Hub",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="call-outline" color={color} size={size} />
          ),
        }}
      />

      {/* Key feature 4: Profile */}
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" color={color} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 20,
  },
  buttonContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 16,
    backgroundColor: "#4682A9",
    height: 32,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 12,
    marginLeft: 6,
  },
  expiringText: {
    color: "#ff5252",
  },
  headerButton: {
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 16,
    backgroundColor: "#4682A9",
    width: 35,
    height: 35,
    borderRadius: 12,
  },
  badge: {
    position: "absolute",
    top: -2,
    right: 0,
    width: 10,
    height: 10,
    borderRadius: 12,
    backgroundColor: "#ff5252",
  },
});
