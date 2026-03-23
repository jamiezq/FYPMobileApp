/**
 * Quiz content used is adapted from OSHA's Emergency Preparedness and Response Quiz.
 * https://www.osha.gov/sites/default/files/activities_epr_quiz.pdf
 *
 * Disclaimer: This app is not affiliated with or endorsed by OSHA.
 *
 * References used:
 * - Shuffle method:
 *   https://www.freecodecamp.org/news/how-to-shuffle-an-array-of-items-using-javascript-or-typescript/
 */

import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useGame } from "../context/GameContext";

export default function Quiz() {
  const router = useRouter();
  const { markQuizCompleted } = useGame();

  const { id } = useLocalSearchParams<{ id: string }>();
  const [hasMarkedComplete, setHasMarkedComplete] = useState(false);

  // Questions
  const questionDatabase = [
    {
      question: "Why is emergency preparedness important?",
      options: [
        "a. Reduces the amount of damage or losses",
        "b. Reduces unexpected costs due to damage",
        "c. Lessens the severity or amount of injuries",
        "d. Helps return to full capacity and operations faster",
        "e. All of the above",
      ],
      correctIndex: 4,
    },
    {
      question:
        "Which of these statements is true? A workplace emergency does not ______.",
      options: [
        "a. Always happen during business hours",
        "b. Cause physical or environmental damage",
        "c. Disrupt or shut down operations",
        "d. Threaten workers, customers or the public",
      ],
      correctIndex: 0,
    },
    {
      question: "All of these are types of emergencies except:",
      options: [
        "a. Hurricanes",
        "b. Rain",
        "c. Civil disturbances",
        "d. Power outages",
      ],
      correctIndex: 1,
    },
    {
      question:
        "A(n) ______ is the route employees are directed to follow in the event of an emergency where evacuation of the facility is the best course of action.",
      options: [
        "a. Occupant load",
        "b. Refuge area",
        "c. Exit strategy",
        "d. Exit route",
      ],
      correctIndex: 3,
    },
    {
      question:
        "The most common reason for needing to evacuate a workplace is a ______.",
      options: ["a. Chemical spill", "b. Fire", "c. Earthquake", "d. Flood"],
      correctIndex: 1,
    },
    {
      question:
        "Which of the following does not need to be included in an Emergency Action Plan?",
      options: [
        "a. Evacuation procedures and identification of all exit routes",
        "b. Methods of reporting emergencies by an employee",
        "c. Procedures for accounting of all employees after evacuation, or upon a shelter-in place emergency",
        "d. Procedures for electrical safety",
      ],
      correctIndex: 3,
    },
    {
      question:
        "For which of these emergencies may shelter-in-place be the best course of action?",
      options: [
        "a. Chemical release outside the facility",
        "b. Fire in the facility",
        "c. Severe hailstorm",
        "d. Flash flood in the facility",
      ],
      correctIndex: 0,
    },
    {
      question: "Which of the following may make an emergency situation worse?",
      options: [
        "a. A lack of information regarding the facility's Emergency Action Plan",
        "b. A poorly created Emergency Action Plan",
        "c. Confusion or panic",
        "d. All of the above",
      ],
      correctIndex: 3,
    },
    {
      question: "An emergency kit should include all of the following except:",
      options: [
        "a. Non-perishable foods",
        "b. Water",
        "c. Electric can opener (for food)",
        "d. Flashlight",
      ],
      correctIndex: 2,
    },
    {
      question:
        "A home emergency kit should contain enough supplies to last how many days?",
      options: ["a. One", "b. Three", "c. Five", "d. Seven"],
      correctIndex: 1,
    },
  ];

  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [score, setScore] = useState(0);

  // Slice limits to 3 questions per quiz to reduce time taken to complete quizzes
  const [questions] = useState(() => shuffle(questionDatabase).slice(0, 3));
  const currentQuestion = questions[current];
  const progress = ((current + 1) / questions.length) * 100;

  // Shuffle questions (create a copy of the array, randomise the order, keep original data)
  function shuffle<T>(array: T[]) {
    return [...array].sort(() => Math.random() - 0.5);
  }

  // Toggle selected options
  function selectOption(index: number) {
    if (isConfirmed) return;
    setSelected(index);
  }

  // Confirm answer and get score
  function confirmAnswer() {
    if (selected === null) return;
    setIsConfirmed(true);
    if (selected === currentQuestion.correctIndex) {
      setScore((s) => s + 1);
    }
  }

  function nextQuestion() {
    setSelected(null);
    setIsConfirmed(false);
    setCurrent((c) => c + 1);
  }

  useEffect(() => {
    if (!currentQuestion && !hasMarkedComplete) {
      markQuizCompleted(Number(id));
      setHasMarkedComplete(true);
    }
  }, [currentQuestion, hasMarkedComplete, id, markQuizCompleted]);

  if (!currentQuestion) {
    return (
      <>
        <Stack.Screen options={{ title: "Quiz Completed" }} />

        <View style={styles.completeContainer}>
          <Text style={styles.completeTitle}>Quiz Completed</Text>
          <Text style={styles.completeScore}>
            Your score: {score} / {questions.length}
          </Text>
          <Pressable
            style={styles.backButton}
            onPress={() => {
              router.back();
            }}
          >
            <Text style={styles.backButtonText}>Back</Text>
          </Pressable>
        </View>
      </>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: `Quiz ${id}`,
        }}
      />

      {/* Progress Bar */}
      <View style={styles.progressWrapper}>
        <View style={styles.progressContainer}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
      </View>
      <Text style={styles.progressText}>
        Question {current + 1} of {questions.length}
      </Text>

      <View style={styles.container}>
        <Text style={styles.title}>{currentQuestion.question}</Text>
        {currentQuestion.options.map((option, index) => (
          <Pressable
            key={index}
            style={[
              styles.option,

              // Toggle selected options
              selected === index && !isConfirmed && styles.selected,

              // Confirm answer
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
  container: {
    flex: 1,
    padding: 30,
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
