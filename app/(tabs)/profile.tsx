/**
 * Images are designed by Freepik (www.freepik.com).
 * Full image attributions can be found in ImageAttribution.txt.
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  ImageSourcePropType,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useGame } from "../context/GameContext";

// Character Images (from Shop)
const CHARACTER_IMAGES: Record<string, ImageSourcePropType> = {
  male_char: require("../../assets/images/male-char.jpg"),
  female_char: require("../../assets/images/female-char.jpg"),
  female_char_glass: require("../../assets/images/female-char-glass.jpg"),
  male_char_farmer: require("../../assets/images/male-char-farmer.jpg"),
  male_char_gentleman: require("../../assets/images/male-char-gentleman.jpg"),
};

export default function Profile() {
  const router = useRouter();
  const { equippedCharacter } = useGame();

  const [username, setUsername] = useState("");

  // Load username
  useEffect(() => {
    const loadUser = async () => {
      try {
        const storedUser = await AsyncStorage.getItem("currentUser");
        if (storedUser) {
          const user = JSON.parse(storedUser);
          setUsername(user.username);
        }
      } catch (err) {
        console.log(err);
      }
    };
    loadUser();
  }, []);

  // Logout
  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem("userLoggedIn");
      await AsyncStorage.removeItem("currentUser");
      Alert.alert("Logged out", "You have been logged out.");
      router.replace("/");
    } catch (err) {
      console.log(err);
      Alert.alert("Error", "Something went wrong.");
    }
  };

  // Delete account
  const handleDeleteAccount = async () => {
    Alert.alert(
      "Delete Account",
      "This action cannot be undone. Are you sure?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const usersExist = await AsyncStorage.getItem("users");
              const users = usersExist ? JSON.parse(usersExist) : [];

              // Remove current user
              const storedCurrentUser =
                await AsyncStorage.getItem("currentUser");
              const currentUser = storedCurrentUser
                ? JSON.parse(storedCurrentUser)
                : null;

              // Filter out current user
              const updatedUsers = users.filter(
                (u: any) => u.email !== currentUser.email,
              );

              await AsyncStorage.setItem("users", JSON.stringify(updatedUsers));
              await AsyncStorage.removeItem("currentUser");
              await AsyncStorage.removeItem("userLoggedIn");
              await AsyncStorage.clear();

              Alert.alert("Deleted", "Your account has been removed.");
              router.replace("/");
            } catch (err) {
              console.log(err);
              Alert.alert("Error", "Something went wrong.");
            }
          },
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      {/* Profile Header */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          {equippedCharacter && CHARACTER_IMAGES[equippedCharacter] ? (
            <Image
              source={CHARACTER_IMAGES[equippedCharacter]}
              style={styles.avatarImage}
              resizeMode="contain"
            />
          ) : (
            <Text style={styles.avatarText}>?</Text>
          )}
        </View>
        <Text style={styles.username}>{username}</Text>
      </View>

      {/* Privacy Notice */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Privacy Notice</Text>
        <Text style={styles.text}>
          - Location is used only for disaster alerts and local resources.
        </Text>
        <Text style={styles.text}>- Location data is not stored.</Text>
        <Text style={styles.text}>
          - Location is not shared with any third parties.
        </Text>
      </View>

      {/* Actions */}
      <View style={styles.section}>
        <Pressable style={styles.deleteButton} onPress={handleDeleteAccount}>
          <Text style={styles.buttonText}>Delete Account</Text>
        </Pressable>
        <Pressable style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.buttonText}>Logout</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  header: {
    alignItems: "center",
    marginBottom: 30,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#cccccc",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  avatarImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
  },
  avatarText: {
    fontSize: 14,
  },
  username: {
    fontSize: 20,
    fontWeight: "bold",
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
  },
  text: {
    fontSize: 14,
    marginBottom: 6,
  },
  deleteButton: {
    backgroundColor: "#ff5252",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 12,
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
  },
  logoutButton: {
    backgroundColor: "#4682A9",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },
});
