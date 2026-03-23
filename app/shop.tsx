/**
 * Images are designed by Freepik (www.freepik.com).
 * Full image attributions can be found in ImageAttribution.txt.
 */

import {
  Image,
  ImageSourcePropType,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useGame } from "./context/GameContext";

const CHARACTERS = [
  {
    id: "male_char",
    cost: 0,
    image: require("../assets/images/male-char.jpg"),
  },
  {
    id: "female_char",
    cost: 10,
    image: require("../assets/images/female-char.jpg"),
  },
  {
    id: "female_char_glass",
    cost: 10,
    image: require("../assets/images/female-char-glass.jpg"),
  },
  {
    id: "male_char_farmer",
    cost: 50,
    image: require("../assets/images/male-char-farmer.jpg"),
  },
  {
    id: "male_char_gentleman",
    cost: 50,
    image: require("../assets/images/male-char-gentleman.jpg"),
  },
];

// Placeholder for now
const ACCESSORIES = [
  {
    id: "coming_soon",
    cost: 0,
    image: require("../assets/images/mascot-cool.jpg"),
    disabled: true,
  },
];

export default function Shop() {
  const { coins, ownedItems, buyItem, equipCharacter, equippedCharacter } =
    useGame();

  const renderCard = (
    id: string,
    cost: number,
    image: ImageSourcePropType,
    equipped?: boolean,
    onEquip?: () => void,
    disabled?: boolean,
  ) => {
    const owned = cost === 0 || ownedItems.includes(id);

    let button;

    if (disabled) {
      button = (
        <View style={[styles.button, styles.disabled]}>
          <Text style={styles.buttonText}>Coming Soon</Text>
        </View>
      );
    } else if (equipped) {
      button = (
        <View style={[styles.button, styles.disabled]}>
          <Text style={styles.buttonText}>In use</Text>
        </View>
      );
    } else if (owned) {
      button = (
        <Pressable style={styles.button} onPress={onEquip}>
          <Text style={styles.buttonText}>Equip</Text>
        </Pressable>
      );
    } else {
      button = (
        <Pressable style={styles.button} onPress={() => buyItem(id, cost)}>
          <Text style={styles.buttonText}>{cost} 🪙</Text>
        </Pressable>
      );
    }

    return (
      <View key={id} style={styles.card}>
        {/* Image */}
        <Image source={image} style={styles.image} resizeMode="contain" />
        {/* Button */}
        {button}
      </View>
    );
  };

  return (
    <View style={styles.screen}>
      {/*Header*/}
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle}>Shop</Text>
        <Text style={styles.coins}>🪙 {coins}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Characters Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Characters</Text>
          <View style={styles.grid}>
            {CHARACTERS.map((c) =>
              renderCard(
                c.id,
                c.cost,
                c.image,
                equippedCharacter === c.id,
                () => equipCharacter(c.id),
              ),
            )}
          </View>
        </View>

        {/* Accessories Section (Placeholder)*/}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Accessories</Text>
          <View style={styles.grid}>
            {ACCESSORIES.map((a) =>
              renderCard(a.id, a.cost, a.image, false, undefined, a.disabled),
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
const styles = StyleSheet.create({
  card: {
    width: 170,
    height: 210,
    backgroundColor: "white",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
  },
  image: {
    width: "90%",
    height: 140,
    marginBottom: 12,
  },
  button: {
    width: "100%",
    paddingVertical: 8,
    backgroundColor: "#4682A9",
    borderRadius: 20,
    alignItems: "center",
  },
  disabled: {
    opacity: 0.4,
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
  },
  screen: {
    flex: 1,
    padding: 16,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
  },
  coins: {
    fontSize: 16,
    fontWeight: "bold",
  },
  scrollContent: {
    paddingBottom: 40,
  },
  section: {
    backgroundColor: "#4682A9",
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "white",
    marginBottom: 12,
  },
  grid: {
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 12,
  },
});
