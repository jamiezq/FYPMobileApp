/**
 * Images are designed by Freepik (www.freepik.com).
 * Full image attributions can be found in ImageAttribution.txt.
 *
 * References used:
 * - react-native-svg
 *   https://docs.expo.dev/versions/latest/sdk/svg/
 *
 * - Pressable:
 *   https://reactnative.dev/docs/pressable
 */

import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import {
  Dimensions,
  Image,
  ImageSourcePropType,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Svg, { Path, Image as SvgImage } from "react-native-svg"; // For village path
import { useGame } from "../context/GameContext";

// Topics List
const TOPICS = [
  { id: 1, name: "Emergency Preparedness and Response", unlocked: true },
  { id: 2, name: "First Aid", unlocked: false },
  { id: 3, name: "Evacuation Skills", unlocked: false },
];

// Interactive Quizzes
const QUIZZES = [
  { id: 1, x: 270, y: 240 },
  { id: 2, x: 195, y: 380 },
  { id: 3, x: 200, y: 680 },
  { id: 4, x: 275, y: 820 },
  { id: 5, x: 190, y: 990 },
  { id: 6, x: 260, y: 1350 },
  { id: 7, x: 230, y: 1530 },
  { id: 8, x: 130, y: 1680 },
];

// Building Images
const BUILDINGS = [
  {
    id: 1,
    x: 200,
    y: 0,
    default: require("../../assets/images/emergency-isometric-composition.png"),
    upgraded: require("../../assets/images/emergency-isometric-composition.png"),
    unlockAfterQuiz: 1,
  },
  {
    id: 2,
    x: 110,
    y: 470,
    default: require("../../assets/images/builders-with-construction-vehicle-lighting-equipment.png"),
    upgraded: require("../../assets/images/isometric-realistic-transport-set.png"),
    unlockAfterQuiz: 2,
  },
  {
    id: 3,
    x: 110,
    y: 1070,
    default: require("../../assets/images/builders-with-construction-vehicle-lighting-equipment.png"),
    upgraded: require("../../assets/images/helping-survivors-isometric-background.png"),
    unlockAfterQuiz: 5,
  },
  {
    id: 4,
    x: 200,
    y: 1790,
    default: require("../../assets/images/builders-with-construction-vehicle-lighting-equipment.png"),
    upgraded: require("../../assets/images/police-station-building.png"),
    unlockAfterQuiz: 8,
  },
];

// Mascot Images
const MASCOT_STATES = {
  sad: {
    image: require("../../assets/images/mascot-sad.png"),
    speech: "Did you forget to do your quiz?",
  },
  happy: {
    image: require("../../assets/images/mascot-happy.png"),
    speech: "Great job! You completed a quiz today!",
  },
};

// Character Images (Shop)
const CHARACTER_IMAGES: Record<string, ImageSourcePropType> = {
  male_char: require("../../assets/images/male-char.jpg"),
  female_char: require("../../assets/images/female-char.jpg"),
  female_char_glass: require("../../assets/images/female-char-glass.jpg"),
  male_char_farmer: require("../../assets/images/male-char-farmer.jpg"),
  male_char_gentleman: require("../../assets/images/male-char-gentleman.jpg"),
};

export default function VirtualVillage() {
  const { completedQuizzes, equippedCharacter, randomEvent } = useGame();

  const [showTopics, setShowTopics] = useState(false);

  // Minimise topic dropdown when switching screens
  useFocusEffect(
    useCallback(() => {
      return () => {
        setShowTopics(false);
      };
    }, []),
  );

  // ===== Quiz Progression =====
  const hasCompletedAnyQuiz = completedQuizzes.length > 0;

  const lastUnlockedQuiz = Math.max(1, ...completedQuizzes.map((id) => id + 1));

  const activeQuiz = QUIZZES.find((n) => n.id === lastUnlockedQuiz);

  // ===== Quiz Logic =====
  const isUnlocked = (id: number) => {
    if (id === 1) return true; // Quiz 1 unlocked by default
    return completedQuizzes.includes(id - 1);
  };

  const openQuiz = (id: number) => {
    router.push(`./quiz/${id}`);
  };

  // ===== Buildings Logic =====
  const isBuildingUpgraded = (unlockAfterQuiz: number) => {
    return completedQuizzes.length >= unlockAfterQuiz;
  };

  // ===== Mascot with Speech Bubble =====
  const [showBubble, setShowBubble] = useState(false);
  const bubbleTimeout = useRef<number | null>(null);

  const mascotState = hasCompletedAnyQuiz
    ? MASCOT_STATES.happy
    : MASCOT_STATES.sad;

  const onMascotPress = () => {
    setShowBubble(true);
    if (bubbleTimeout.current !== null) {
      clearTimeout(bubbleTimeout.current);
    }
    bubbleTimeout.current = setTimeout(() => {
      setShowBubble(false);
    }, 3000); // Bubble disappears after 3 seconds
  };

  // ===== Random Event Popup =====
  const [showEventPopup, setShowEventPopup] = useState(true);

  // ===== For Scaling ======
  const { width } = Dimensions.get("window"); // Set usable screen area as width
  const SCALE = width / 400;
  const QUIZ_SIZE = 56 * SCALE;
  const AVATAR_SIZE = 60 * SCALE;
  const MASCOT_SIZE = 120 * SCALE;

  return (
    <View style={styles.screen}>
      {showTopics && (
        <Pressable
          style={styles.backdrop} // Invisible full-screen layer
          onPress={() => setShowTopics(false)} // Dropdown minimises when tapping outside dropdown
        />
      )}

      {/* Topics Bar Overlay */}
      <View style={styles.topicOverlay}>
        {/* Current Topic */}
        <Pressable
          style={styles.topicBar}
          onPress={() => setShowTopics(!showTopics)}
        >
          <Text style={styles.topicBarText}>{TOPICS[0].name}</Text>
          <Text style={styles.topicBarText}>{showTopics ? "▲" : "▼"}</Text>
        </Pressable>

        {/* Expanded List */}
        {showTopics && (
          <View style={styles.topicDropdown}>
            {TOPICS.slice(1).map(
              (
                topic, // Show other topics
              ) => (
                <View key={topic.id} style={styles.topicItem}>
                  <Text style={styles.topicItemText}>
                    {topic.name} (Coming Soon)
                  </Text>
                </View>
              ),
            )}
          </View>
        )}
      </View>

      {/* Scrollable Screen */}
      <ScrollView contentContainerStyle={styles.container}>
        <View style={[styles.village, { height: 2000 * SCALE }]}>
          {/* Village Path */}
          <Svg
            height={2000 * SCALE}
            width="100%"
            viewBox="0 -90 400 2000"
            style={StyleSheet.absoluteFill} // Ensures path is behind everything else
            pointerEvents="none"
          >
            <Path
              d="
                M 200 0
                C 460 200, -100 400, 200 600
                C 460 800, -100 1000, 200 1200
                C 460 1400, -100 1600, 200 1800
              "
              stroke="#91C8E4"
              strokeWidth={20}
              fill="none"
              strokeLinecap="round"
            />

            {/* Buildings */}
            {BUILDINGS.map((b) => {
              const upgraded = isBuildingUpgraded(b.unlockAfterQuiz);
              return (
                <SvgImage
                  key={b.id}
                  width={200}
                  height={200}
                  x={b.x - 100}
                  y={b.y - 100}
                  href={upgraded ? b.upgraded : b.default}
                />
              );
            })}
          </Svg>

          {/* Interactive Quizzes */}
          {QUIZZES.map((n) => {
            const unlocked = isUnlocked(n.id);
            return (
              <Pressable
                key={n.id}
                onPress={() => unlocked && openQuiz(n.id)}
                hitSlop={10} // Expand touch area by 10px
                style={[
                  styles.quizButton,
                  !unlocked && styles.quizLocked,
                  {
                    width: QUIZ_SIZE,
                    height: QUIZ_SIZE,
                    left: n.x * SCALE - QUIZ_SIZE / 2,
                    top: n.y * SCALE - QUIZ_SIZE / 2,
                    borderRadius: QUIZ_SIZE / 2,
                  },
                ]}
              >
                <Text style={styles.quizNumber}>{unlocked ? n.id : "🔒"}</Text>
              </Pressable>
            );
          })}

          {/* Avatar */}
          {equippedCharacter && activeQuiz && (
            <Image
              source={CHARACTER_IMAGES[equippedCharacter]}
              style={[
                styles.avatar,
                {
                  width: AVATAR_SIZE,
                  height: AVATAR_SIZE,
                  left: activeQuiz.x * SCALE + 40 * SCALE,
                  top: activeQuiz.y * SCALE - 35 * SCALE,
                  borderRadius: 12 * SCALE,
                },
              ]}
              resizeMode="contain"
            />
          )}
        </View>
      </ScrollView>

      {/* Mascot and Speech Bubble */}
      <View style={styles.mascotContainer}>
        {showBubble && (
          <View
            style={[
              styles.speechBubble,
              {
                width: 200 * SCALE,
                bottom: MASCOT_SIZE + 10,
                borderRadius: 12 * SCALE,
                paddingVertical: 10 * SCALE,
                paddingHorizontal: 16 * SCALE,
              },
            ]}
          >
            <Text style={styles.speechText}>{mascotState.speech}</Text>
          </View>
        )}
        <Pressable onPress={onMascotPress}>
          <Image
            source={mascotState.image}
            style={{
              width: MASCOT_SIZE,
              height: MASCOT_SIZE,
            }}
            resizeMode="contain"
          />
        </Pressable>
      </View>

      {/* Random Event Popup */}
      {randomEvent?.active && showEventPopup && (
        <View style={styles.eventOverlay}>
          <View style={styles.eventCard}>
            <Pressable
              style={styles.closeButton}
              onPress={() => setShowEventPopup(false)}
            >
              <Text style={styles.eventClose}>ⓧ</Text>
            </Pressable>

            <Text style={styles.eventTitle}>{randomEvent.title}</Text>
            <Text style={styles.eventDescription}>
              {randomEvent.description}
            </Text>

            <Pressable
              style={styles.eventButton}
              onPress={() => router.push("/random-event")}
            >
              <Text style={styles.eventButtonText}>Start quiz</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  backdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 30,
  },
  topicOverlay: {
    position: "absolute",
    top: 10,
    left: 10,
    right: 10,
    zIndex: 40, // Stack bar on top of invisible backdrop
    elevation: 12,
  },
  topicBar: {
    backgroundColor: "#4682A9",
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignContent: "center",
  },
  topicBarText: {
    color: "white",
    fontSize: 14,
  },
  topicDropdown: {
    backgroundColor: "rgba(70, 130, 169, 0.6)",
    borderRadius: 12,
    overflow: "hidden",
  },
  topicItem: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderColor: "white",
  },
  topicItemText: {
    color: "white",
    fontSize: 14,
  },
  container: {
    paddingTop: 60,
    paddingBottom: 80,
  },
  village: {
    width: "100%",
    position: "relative",
  },
  quizButton: {
    position: "absolute",
    width: 56,
    height: 56,
    backgroundColor: "#4682A9",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10, // Stack quiz nodes above village path
    elevation: 2,
  },
  quizNumber: {
    color: "white",
    fontWeight: "bold",
    fontSize: 14,
  },
  avatar: {
    position: "absolute",
    width: 60,
    height: 60,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#cccccc",
    shadowColor: "black",
    shadowOpacity: 0.15,
    shadowRadius: 6,
    zIndex: 20,
    elevation: 4,
  },
  mascotContainer: {
    position: "absolute",
    bottom: 20,
    right: 20,
    zIndex: 40, // Stack mascot and speech bubble above path, building, quiz, avatar
    elevation: 12,
  },
  mascot: {
    width: 120,
    height: 120,
  },
  speechBubble: {
    position: "absolute",
    bottom: 120,
    right: 0,
    width: 200,
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: "white",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#cccccc",
    shadowColor: "black",
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 5,
  },
  speechText: {
    color: "black",
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
  },
  quizLocked: {
    backgroundColor: "#4682A9",
    opacity: 0.7,
  },
  eventOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 50, // Stack random event popup above mascot
  },
  eventCard: {
    width: 300,
    backgroundColor: "white",
    borderRadius: 12,
    padding: 20,
    elevation: 10,
  },
  closeButton: {
    position: "absolute",
    top: 10,
    right: 10,
  },
  eventTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 8,
  },
  eventDescription: {
    fontSize: 14,
    marginBottom: 16,
  },
  eventButton: {
    backgroundColor: "#4682A9",
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: "center",
  },
  eventClose: {
    fontSize: 24,
  },
  eventButtonText: {
    color: "white",
    fontWeight: "bold",
  },
});
