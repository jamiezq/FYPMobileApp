import { Pressable, StyleSheet, Text, View } from "react-native";
import { useGame } from "./context/GameContext";

export default function Tasks() {
  const {
    coins,
    tasks,
    claimDailyLogin,
    claimQuiz1Reward,
    claimQuiz3Reward,
    claimWeeklyLogin5,
    claimWeeklyQuiz,
    claimWeeklyEvent1,
    claimWeeklyEvent3,
  } = useGame();

  const completedToday = tasks.quizzesCompletedToday;

  // ===== Daily Progress bar =====
  const dailyCompleted =
    (tasks.dailyLogin ? 1 : 0) +
    (tasks.dailyQuiz1Claimed ? 1 : 0) +
    (tasks.dailyQuiz3Claimed ? 1 : 0);

  const dailyProgress = dailyCompleted / 3;

  // ===== Weekly Progress bar =====
  const weeklyCompleted =
    (tasks.weeklyLogin5Claimed ? 1 : 0) +
    (tasks.weeklyQuiz8Claimed ? 1 : 0) +
    (tasks.weeklyEvent1Claimed ? 1 : 0) +
    (tasks.weeklyEvent3Claimed ? 1 : 0);

  const weeklyProgress = weeklyCompleted / 4;

  return (
    <View style={styles.screen}>
      {/* Daily Tasks */}
      <View style={styles.section}>
        {/* Header */}
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Daily Tasks</Text>
          <Text style={styles.coins}>🪙 {coins}</Text>
        </View>

        {/* Progress Section */}
        <View style={styles.progressWrapper}>
          <View style={styles.progressBarContainer}>
            {/* Progress Bar */}
            <View style={styles.progressBarBackground}>
              <View
                style={[
                  styles.progressBarFill,
                  { width: `${dailyProgress * 100}%` },
                ]}
              />
            </View>

            {/* Reward Milestones */}
            <View style={styles.milestoneRow}>
              <Text style={[styles.milestone, { left: "33%" }]}>+1🪙</Text>
              <Text style={[styles.milestone, { left: "66%" }]}>+1🪙</Text>
              <Text style={[styles.milestone, { left: "99%" }]}>+2🪙</Text>
            </View>
          </View>
        </View>

        {/* Tasks Container */}
        <View style={styles.container}>
          {/* Task 1 - Daily Login */}
          <View style={styles.taskRow}>
            <View style={styles.taskLeft}>
              <Text style={styles.taskTitle}>Login Daily</Text>
              <Text style={styles.taskProgress}>
                {tasks.dailyLogin ? "" : "Not claimed"}
              </Text>
            </View>
            <Pressable
              style={[styles.claimButton, tasks.dailyLogin && styles.disabled]}
              onPress={claimDailyLogin}
              disabled={tasks.dailyLogin}
            >
              <Text style={styles.claimText}>
                {tasks.dailyLogin ? "Claimed" : "Claim"}
              </Text>
            </Pressable>
          </View>

          {/* Task 2 - Complete 1 Quiz */}
          <View style={styles.taskRow}>
            <View style={styles.taskLeft}>
              <Text style={styles.taskTitle}>Complete 1 Quiz</Text>
              <Text style={styles.taskProgress}>
                {Math.min(completedToday, 1)} / 1
              </Text>
            </View>
            <Pressable
              style={[
                styles.claimButton,
                (tasks.dailyQuiz1Claimed || completedToday < 1) &&
                  styles.disabled,
              ]}
              onPress={claimQuiz1Reward}
              disabled={tasks.dailyQuiz1Claimed || completedToday < 1}
            >
              <Text style={styles.claimText}>
                {tasks.dailyQuiz1Claimed ? "Claimed" : "Claim"}
              </Text>
            </Pressable>
          </View>

          {/* Task 3 - Complete 3 Quizzes */}
          <View style={styles.taskRow}>
            <View style={styles.taskLeft}>
              <Text style={styles.taskTitle}>Complete 3 Quizzes</Text>
              <Text style={styles.taskProgress}>
                {Math.min(completedToday, 3)} / 3
              </Text>
            </View>
            <Pressable
              style={[
                styles.claimButton,
                (tasks.dailyQuiz3Claimed || completedToday < 3) &&
                  styles.disabled,
              ]}
              onPress={claimQuiz3Reward}
              disabled={tasks.dailyQuiz3Claimed || completedToday < 3}
            >
              <Text style={styles.claimText}>
                {tasks.dailyQuiz3Claimed ? "Claimed" : "Claim"}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>

      {/* Weekly Tasks */}
      <View style={styles.section}>
        {/* Header */}
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Weekly Tasks</Text>
        </View>

        {/* Progress Section */}
        <View style={styles.progressWrapper}>
          <View style={styles.progressBarContainer}>
            {/* Progress Bar */}
            <View style={styles.progressBarBackground}>
              <View
                style={[
                  styles.progressBarFill,
                  { width: `${weeklyProgress * 100}%` },
                ]}
              />
            </View>

            {/* Reward Milestones */}
            <View style={styles.milestoneRow}>
              <Text style={[styles.milestone, { left: "25%" }]}>+1🪙</Text>
              <Text style={[styles.milestone, { left: "50%" }]}>+1🪙</Text>
              <Text style={[styles.milestone, { left: "75%" }]}>+2🪙</Text>
              <Text style={[styles.milestone, { left: "100%" }]}>+3🪙</Text>
            </View>
          </View>
        </View>

        {/* Tasks Container */}
        <View style={styles.container}>
          {/* Task 1 - Login 5 times */}
          <View style={styles.taskRow}>
            <View style={styles.taskLeft}>
              <Text style={styles.taskTitle}>Claim daily login 5 times</Text>
              <Text style={styles.taskProgress}>
                {Math.min(tasks.weeklyLogin, 5)} / 5
              </Text>
            </View>
            <Pressable
              style={[
                styles.claimButton,
                (tasks.weeklyLogin5Claimed || tasks.weeklyLogin < 5) &&
                  styles.disabled,
              ]}
              onPress={claimWeeklyLogin5}
              disabled={tasks.weeklyLogin5Claimed || tasks.weeklyLogin < 5}
            >
              <Text style={styles.claimText}>
                {tasks.weeklyLogin5Claimed ? "Claimed" : "Claim"}
              </Text>
            </Pressable>
          </View>

          {/*  Task 2 - Complete 8 quizzes */}
          <View style={styles.taskRow}>
            <View style={styles.taskLeft}>
              <Text style={styles.taskTitle}>Complete 8 quizzes</Text>
              <Text style={styles.taskProgress}>
                {Math.min(tasks.quizzesCompletedWeek, 8)} / 8
              </Text>
            </View>
            <Pressable
              style={[
                styles.claimButton,
                (tasks.weeklyQuiz8Claimed || tasks.quizzesCompletedWeek < 8) &&
                  styles.disabled,
              ]}
              onPress={claimWeeklyQuiz}
              disabled={
                tasks.weeklyQuiz8Claimed || tasks.quizzesCompletedWeek < 8
              }
            >
              <Text style={styles.claimText}>
                {tasks.weeklyQuiz8Claimed ? "Claimed" : "Claim"}
              </Text>
            </Pressable>
          </View>

          {/* Task 3 - Complete 1 random event */}
          <View style={styles.taskRow}>
            <View style={styles.taskLeft}>
              <Text style={styles.taskTitle}>Complete 1 random event</Text>
              <Text style={styles.taskProgress}>
                {Math.min(tasks.randomEventsCompletedWeek, 1)} / 1
              </Text>
            </View>
            <Pressable
              style={[
                styles.claimButton,
                (tasks.weeklyEvent1Claimed ||
                  tasks.randomEventsCompletedWeek < 1) &&
                  styles.disabled,
              ]}
              onPress={claimWeeklyEvent1}
              disabled={
                tasks.weeklyEvent1Claimed || tasks.randomEventsCompletedWeek < 1
              }
            >
              <Text style={styles.claimText}>
                {tasks.weeklyEvent1Claimed ? "Claimed" : "Claim"}
              </Text>
            </Pressable>
          </View>

          {/* Task 4 - Complete 3 random events */}
          <View style={styles.taskRow}>
            <View style={styles.taskLeft}>
              <Text style={styles.taskTitle}>Complete 3 random events</Text>
              <Text style={styles.taskProgress}>
                {Math.min(tasks.randomEventsCompletedWeek, 3)} / 3
              </Text>
            </View>
            <Pressable
              style={[
                styles.claimButton,
                (tasks.weeklyEvent3Claimed ||
                  tasks.randomEventsCompletedWeek < 3) &&
                  styles.disabled,
              ]}
              onPress={claimWeeklyEvent3}
              disabled={
                tasks.weeklyEvent3Claimed || tasks.randomEventsCompletedWeek < 3
              }
            >
              <Text style={styles.claimText}>
                {tasks.weeklyEvent3Claimed ? "Claimed" : "Claim"}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 16,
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
  progressWrapper: {
    marginBottom: 24,
    marginLeft: 5,
    marginRight: 5,
  },
  progressBarContainer: {
    position: "relative",
  },
  progressBarBackground: {
    height: 10,
    backgroundColor: "#cccccc",
    borderRadius: 12,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: "#4682A9",
  },
  milestoneRow: {
    position: "absolute",
    top: 14,
    left: 0,
    right: 0,
    height: 20,
  },
  milestone: {
    position: "absolute",
    transform: [{ translateX: -12 }], // Centers text
    fontSize: 12,
    fontWeight: "bold",
    color: "#666666",
    opacity: 0.4,
  },
  container: {
    backgroundColor: "#4682A9",
    borderRadius: 12,
    padding: 12,
  },
  taskRow: {
    flexDirection: "row",
    alignContent: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
  },
  taskLeft: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "white",
  },
  taskProgress: {
    fontSize: 13,
    color: "white",
    opacity: 0.5,
    marginTop: 2,
  },
  claimButton: {
    width: 100,
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: "white",
    borderRadius: 20,
    alignItems: "center",
  },
  claimText: {
    color: "black",
    fontWeight: "bold",
  },
  disabled: {
    opacity: 0.4,
  },
});
