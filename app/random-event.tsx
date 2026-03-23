/**
 * Images are designed by Freepik (www.freepik.com).
 * Full image attributions can be found in ImageAttribution.txt.
 */

import { router, Stack } from "expo-router";
import { useState } from "react";
import {
  Image,
  ImageSourcePropType,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useGame } from "./context/GameContext";

type ImageOption = {
  id: string;
  image: ImageSourcePropType;
  label?: string;
  x: number;
  y: number;
};

type EventQuestion =
  | {
      type: "text";
      title: string;
      question: string;
      options: string[];
      correctIndex: number;
    }
  | {
      type: "image";
      title: string;
      question: string;
      background: any;
      options: ImageOption[];
      correctIndex: number;
    };

const eventQuestions: EventQuestion[] = [
  {
    type: "text",
    title: "Earthquake incoming!",
    question: "You're currently in a building. What should you do?",
    options: [
      "a. Drop, cover and hold on",
      "b. Run outside quickly",
      "c. Use the elevator",
    ],
    correctIndex: 0,
  },
  {
    type: "image",
    title: "Emergency kit",
    question:
      "You managed to retrieve your emergency kit. Which item can you use in your current situation? (Select one item)",
    background: require("../assets/images/emergency-kit-v3.png"),
    options: [
      {
        id: "whistle",
        image: require("../assets/images/whistle.png"),
        label: "Whistle",
        x: 0,
        y: 0,
      },
      {
        id: "tape",
        image: require("../assets/images/tape.png"),
        label: "Tape",
        x: 70,
        y: 0,
      },
      {
        id: "cash",
        image: require("../assets/images/cash.png"),
        label: "Cash",
        x: 0,
        y: 60,
      },
      {
        id: "compass",
        image: require("../assets/images/compass.png"),
        label: "Compass",
        x: 70,
        y: 60,
      },
    ],
    correctIndex: 0,
  },
];

export default function RandomEventScreen() {
  const { randomEvent, completeRandomEvent } = useGame();

  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [score, setScore] = useState(0);

  const currentQuestion = eventQuestions[current];
  const progress = ((current + 1) / eventQuestions.length) * 100;

  // Select option before confirming answer
  function selectOption(index: number) {
    if (isConfirmed) return;
    setSelected(index);
  }

  // Check answer and update score
  function confirmAnswer() {
    if (selected === null) return;
    setIsConfirmed(true);

    if (selected === currentQuestion.correctIndex) {
      setScore((s) => s + 1);
    }
  }

  // Clear current state and continue to next question
  function nextQuestion() {
    setSelected(null);
    setIsConfirmed(false);
    setCurrent((c) => c + 1);
  }

  // Exit screen if no active random event
  if (!randomEvent) {
    router.back();
    return null;
  }

  // Display score when random event is completed
  if (!currentQuestion) {
    return (
      <View style={styles.completeContainer}>
        <Text style={styles.completeTitle}>Random Event Completed</Text>
        <Text style={styles.completeScore}>
          Score: {score} / {eventQuestions.length}
        </Text>

        <Pressable
          style={styles.backButton}
          onPress={() => {
            completeRandomEvent();
            router.back();
          }}
        >
          <Text style={styles.backButtonText}>Done</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: currentQuestion.title,
        }}
      />

      {/* Progress Bar */}
      <View style={styles.container}>
        <View style={styles.progressWrapper}>
          <View style={styles.progressContainer}>
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
          </View>
        </View>
        <Text style={styles.progressText}>
          Question {current + 1} of {eventQuestions.length}
        </Text>

        {/* Question */}
        <Text style={styles.title}>{currentQuestion.question}</Text>

        {/* Q1 - Text Type */}
        {currentQuestion.type === "text" &&
          currentQuestion.options.map((option, index) => (
            <Pressable
              key={index}
              style={[
                styles.option,
                selected === index && !isConfirmed && styles.selected,
                isConfirmed &&
                  (index === currentQuestion.correctIndex
                    ? styles.correct
                    : index === selected
                      ? styles.incorrect
                      : null),
              ]}
              onPress={() => selectOption(index)}
            >
              <Text>{option}</Text>
            </Pressable>
          ))}

        {/* Q2 - Image Type */}
        {currentQuestion.type === "image" && (
          <View style={styles.scene}>
            {/* Background - Emergency Kit */}
            <Image
              source={currentQuestion.background}
              style={styles.sceneBackground}
            />
            {/* Options */}
            {currentQuestion.options.map((option, index) => (
              <Pressable
                key={option.id}
                style={[
                  styles.options,
                  {
                    left: `${option.x}%`,
                    top: `${option.y}%`,
                  },
                  selected === index && !isConfirmed && styles.imageSelected,
                  isConfirmed &&
                    (index === currentQuestion.correctIndex
                      ? styles.imageCorrect
                      : index === selected
                        ? styles.imageIncorrect
                        : null),
                ]}
                onPress={() => selectOption(index)}
                disabled={isConfirmed}
              >
                <Image source={option.image} style={styles.optionsImage} />
              </Pressable>
            ))}
          </View>
        )}

        {!isConfirmed && (
          <Pressable
            style={[styles.confirm, selected === null && styles.disabled]}
            onPress={confirmAnswer}
            disabled={selected === null}
          >
            <Text style={styles.buttonText}>Confirm</Text>
          </Pressable>
        )}

        {isConfirmed && (
          <Pressable style={styles.next} onPress={nextQuestion}>
            <Text style={styles.buttonText}>Next</Text>
          </Pressable>
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  completeContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  completeTitle: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 12,
  },
  completeScore: {
    fontSize: 16,
    marginBottom: 24,
  },
  backButton: {
    paddingVertical: 12,
    backgroundColor: "#4682A9",
    borderRadius: 12,
    width: "20%",
    alignItems: "center",
  },
  backButtonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
  container: {
    flex: 1,
    padding: 30,
  },
  progressWrapper: {
    alignItems: "center",
  },
  progressContainer: {
    height: 10,
    width: "95%",
    backgroundColor: "#cccccc",
    borderRadius: 12,
    overflow: "hidden",
    marginVertical: 8,
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#4682A9",
  },
  progressText: {
    marginBottom: 12,
    textAlign: "center",
    fontSize: 12,
    color: "#666666",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 40,
  },
  option: {
    padding: 20,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: "#cccccc",
  },
  selected: {
    backgroundColor: "#91C8E4",
  },
  correct: {
    backgroundColor: "#c8f7c5",
  },
  incorrect: {
    backgroundColor: "#f7c5c5",
  },
  scene: {
    width: "100%",
    position: "relative",
    marginTop: 16,
  },
  sceneBackground: {
    marginLeft: 90,
    marginTop: 70,
    width: "50%",
    height: "50%",
    resizeMode: "contain",
  },
  options: {
    position: "absolute",
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
  },
  imageSelected: {
    backgroundColor: "#91C8E4",
  },
  imageCorrect: {
    backgroundColor: "#c8f7c5",
  },
  imageIncorrect: {
    backgroundColor: "#f7c5c5",
  },
  optionsImage: {
    width: 100,
    height: 100,
    resizeMode: "contain",
  },
  confirm: {
    marginTop: 16,
    padding: 12,
    backgroundColor: "#4682A9",
    alignItems: "center",
    borderRadius: 12,
  },
  disabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
  },
  next: {
    marginTop: 16,
    padding: 12,
    backgroundColor: "#4682A9",
    alignItems: "center",
    borderRadius: 12,
  },
});
