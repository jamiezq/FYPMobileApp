/**
 * References used:
 * - Expiration time with React Native:
 *   https://dev.to/pierre/expiry-tine-react-native-asyncstorage-371l
 *
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useState } from "react";

type TaskProgress = {
  // Daily
  dailyLogin: boolean;
  quizzesCompletedToday: number;
  dailyQuiz1Claimed: boolean;
  dailyQuiz3Claimed: boolean;

  // Daily Milestones
  daily33Claimed: boolean;
  daily66Claimed: boolean;
  daily99Claimed: boolean;

  // Weekly
  weeklyLogin: number;
  quizzesCompletedWeek: number;
  randomEventsCompletedWeek: number;
  weeklyLogin5Claimed: boolean;
  weeklyQuiz8Claimed: boolean;
  weeklyEvent1Claimed: boolean;
  weeklyEvent3Claimed: boolean;

  // Weekly Milestones
  weekly25Claimed: boolean;
  weekly50Claimed: boolean;
  weekly75Claimed: boolean;
  weekly100Claimed: boolean;
};

type RandomEvent = {
  id: string;
  title: string;
  description: string;
  active: boolean;
  completed: boolean;
  expiresAt: number; // Expiration
};

type GameContextType = {
  coins: number;
  completedQuizzes: number[];
  tasks: TaskProgress;
  ownedItems: string[];
  equippedCharacter: string | null;

  markQuizCompleted: (id: number) => void;
  claimDailyLogin: () => void;
  claimQuiz1Reward: () => void;
  claimQuiz3Reward: () => void;

  claimWeeklyLogin5: () => void;
  claimWeeklyQuiz: () => void;
  claimWeeklyEvent1: () => void;
  claimWeeklyEvent3: () => void;

  hasUnclaimedTasks: boolean;

  spendCoins: (amount: number) => boolean;
  buyItem: (id: string, cost: number) => boolean;
  equipCharacter: (id: string) => void;

  randomEvent: RandomEvent | null;
  triggerRandomEvent: (event: RandomEvent) => void;
  completeRandomEvent: () => void;

  setCurrentUser: (user: any) => void;
};

const GameContext = createContext<GameContextType | null>(null);

// For reset and loading fallback
const initialTasks: TaskProgress = {
  // Daily
  dailyLogin: false,
  quizzesCompletedToday: 0,
  dailyQuiz1Claimed: false,
  dailyQuiz3Claimed: false,

  // Daily Milestones
  daily33Claimed: false,
  daily66Claimed: false,
  daily99Claimed: false,

  // Weekly
  weeklyLogin: 0,
  quizzesCompletedWeek: 0,
  randomEventsCompletedWeek: 0,
  weeklyLogin5Claimed: false,
  weeklyQuiz8Claimed: false,
  weeklyEvent1Claimed: false,
  weeklyEvent3Claimed: false,

  // Weekly Milestones
  weekly25Claimed: false,
  weekly50Claimed: false,
  weekly75Claimed: false,
  weekly100Claimed: false,
};

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [coins, setCoins] = useState(100);
  const [completedQuizzes, setCompletedQuizzes] = useState<number[]>([]);
  const [ownedItems, setOwnedItems] = useState<string[]>(["male_char"]);
  const [equippedCharacter, setEquippedCharacter] = useState<string | null>(
    "male_char",
  );

  const [tasks, setTasks] = useState<TaskProgress>(initialTasks);
  const [randomEvent, setRandomEvent] = useState<RandomEvent | null>(null);
  const [loading, setLoading] = useState(true);

  // Track current user
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Load current user
  useEffect(() => {
    const loadUser = async () => {
      try {
        const storedUser = await AsyncStorage.getItem("currentUser");
        setCurrentUser(storedUser ? JSON.parse(storedUser) : null);
      } catch (err) {
        console.log("User load error:", err);
      }
    };
    loadUser();
  }, []);

  // Load game per user
  useEffect(() => {
    const resetGame = () => {
      setCoins(100);
      setCompletedQuizzes([]);
      setTasks(initialTasks);
      setOwnedItems(["male_char"]);
      setEquippedCharacter("male_char");
      setRandomEvent(null);
    };

    if (!currentUser) {
      // Reset if no user found
      resetGame();
      setLoading(false);
      return;
    }

    const loadGame = async () => {
      try {
        setLoading(true);

        const key = `gameData_${currentUser.email}`;
        const saved = await AsyncStorage.getItem(key);

        if (saved) {
          const data = JSON.parse(saved);
          setCoins(data.coins ?? 100);
          setCompletedQuizzes(data.completedQuizzes ?? []);
          setTasks(data.tasks ?? initialTasks);
          setOwnedItems(data.ownedItems ?? ["male_char"]);
          setEquippedCharacter(data.equippedCharacter ?? "male_char");
          setRandomEvent(data.randomEvent ?? null);
        } else {
          resetGame();
        }
      } catch (err) {
        console.log("Load error:", err);
      } finally {
        setLoading(false);
      }
    };
    loadGame();
  }, [currentUser]);

  // Save game per user
  useEffect(() => {
    if (loading || !currentUser) return;

    const saveGame = async () => {
      try {
        const key = `gameData_${currentUser.email}`;

        await AsyncStorage.setItem(
          key,
          JSON.stringify({
            coins,
            completedQuizzes,
            tasks,
            ownedItems,
            equippedCharacter,
            randomEvent,
          }),
        );
      } catch (err) {
        console.log("Save error:", err);
      }
    };
    saveGame();
  }, [
    coins,
    completedQuizzes,
    tasks,
    ownedItems,
    equippedCharacter,
    randomEvent,
    loading,
    currentUser,
  ]);

  // Auto expire countdown logic
  useEffect(() => {
    if (!randomEvent?.active) return;
    const interval = setInterval(() => {
      const now = Date.now();
      if (randomEvent.expiresAt && now >= randomEvent.expiresAt) {
        setRandomEvent(null);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [randomEvent]);

  // ===== Daily Tasks =====
  const getDailyProgress = (t: TaskProgress) => {
    const completed =
      (t.dailyLogin ? 1 : 0) +
      (t.dailyQuiz1Claimed ? 1 : 0) +
      (t.dailyQuiz3Claimed ? 1 : 0);

    return completed / 3;
  };

  const checkDailyProgressRewards = (t: TaskProgress) => {
    const progress = getDailyProgress(t);

    let updated = { ...t };

    if (progress >= 0.33 && !updated.daily33Claimed) {
      setCoins((c) => c + 1);
      updated.daily33Claimed = true;
    }

    if (progress >= 0.66 && !updated.daily66Claimed) {
      setCoins((c) => c + 1);
      updated.daily66Claimed = true;
    }

    if (progress >= 0.99 && !updated.daily99Claimed) {
      setCoins((c) => c + 2);
      updated.daily99Claimed = true;
    }

    return updated;
  };

  const markQuizCompleted = (id: number) => {
    setCompletedQuizzes((prev) => (prev.includes(id) ? prev : [...prev, id]));

    setTasks((t) => ({
      ...t,
      quizzesCompletedToday: t.quizzesCompletedToday + 1,
      quizzesCompletedWeek: t.quizzesCompletedWeek + 1,
    }));

    // (Simulation) Trigger random event after quiz 2
    if (id === 2 && !randomEvent) {
      triggerRandomEvent({
        id: "earthquake_alert",
        title: "Earthquake Incoming!",
        description:
          "Oh no! The village head just activated the early earthquake warning system! What should you do?",
        active: true,
        completed: false,
        expiresAt: Date.now() + 60 * 1000, // (Simulation) 1 minute
      });
    }
  };

  const claimDailyLogin = () => {
    setTasks((t) => {
      if (t.dailyLogin) return t;

      return checkDailyProgressRewards({
        ...t,
        dailyLogin: true,
        weeklyLogin: t.weeklyLogin + 1,
      });
    });
  };

  const claimQuiz1Reward = () => {
    setTasks((t) => {
      if (t.dailyQuiz1Claimed || t.quizzesCompletedToday < 1) return t;

      return checkDailyProgressRewards({
        ...t,
        dailyQuiz1Claimed: true,
      });
    });
  };

  const claimQuiz3Reward = () => {
    setTasks((t) => {
      if (t.dailyQuiz3Claimed || t.quizzesCompletedToday < 3) return t;

      return checkDailyProgressRewards({
        ...t,
        dailyQuiz3Claimed: true,
      });
    });
  };

  // ===== Weekly Tasks =====
  const getWeeklyProgress = (t: TaskProgress) => {
    const completed =
      (t.weeklyLogin5Claimed ? 1 : 0) +
      (t.weeklyQuiz8Claimed ? 1 : 0) +
      (t.weeklyEvent1Claimed ? 1 : 0) +
      (t.weeklyEvent3Claimed ? 1 : 0);

    return completed / 4;
  };

  const checkWeeklyProgressRewards = (t: TaskProgress) => {
    const progress = getWeeklyProgress(t);

    let updated = { ...t };

    if (progress >= 0.25 && !updated.weekly25Claimed) {
      setCoins((c) => c + 1);
      updated.weekly25Claimed = true;
    }

    if (progress >= 0.5 && !updated.weekly50Claimed) {
      setCoins((c) => c + 1);
      updated.weekly50Claimed = true;
    }

    if (progress >= 0.75 && !updated.weekly75Claimed) {
      setCoins((c) => c + 2);
      updated.weekly75Claimed = true;
    }

    if (progress >= 1 && !updated.weekly100Claimed) {
      setCoins((c) => c + 3);
      updated.weekly100Claimed = true;
    }

    return updated;
  };

  const claimWeeklyLogin5 = () => {
    setTasks((t) => {
      if (t.weeklyLogin5Claimed || t.weeklyLogin < 5) return t;
      return checkWeeklyProgressRewards({
        ...t,
        weeklyLogin5Claimed: true,
      });
    });
  };

  const claimWeeklyQuiz = () => {
    setTasks((t) => {
      if (t.weeklyQuiz8Claimed || t.quizzesCompletedWeek < 8) return t;
      return checkWeeklyProgressRewards({
        ...t,
        weeklyQuiz8Claimed: true,
      });
    });
  };

  const claimWeeklyEvent1 = () => {
    setTasks((t) => {
      if (t.weeklyEvent1Claimed || t.randomEventsCompletedWeek < 1) return t;
      return checkWeeklyProgressRewards({
        ...t,
        weeklyEvent1Claimed: true,
      });
    });
  };

  const claimWeeklyEvent3 = () => {
    setTasks((t) => {
      if (t.weeklyEvent3Claimed || t.randomEventsCompletedWeek < 3) return t;
      return checkWeeklyProgressRewards({
        ...t,
        weeklyEvent3Claimed: true,
      });
    });
  };

  // ===== Task Icon Badge Logic =====
  const hasUnclaimedTasks =
    // Daily tasks
    !tasks.dailyLogin ||
    (tasks.quizzesCompletedToday >= 1 && !tasks.dailyQuiz1Claimed) ||
    (tasks.quizzesCompletedToday >= 3 && !tasks.dailyQuiz3Claimed) ||
    // Weekly tasks
    (tasks.weeklyLogin >= 5 && !tasks.weeklyLogin5Claimed) ||
    (tasks.quizzesCompletedWeek >= 8 && !tasks.weeklyQuiz8Claimed) ||
    (tasks.randomEventsCompletedWeek >= 1 && !tasks.weeklyEvent1Claimed) ||
    (tasks.randomEventsCompletedWeek >= 3 && !tasks.weeklyEvent3Claimed);

  // ===== Shop Logic =====
  const spendCoins = (amount: number) => {
    if (coins < amount) return false;
    setCoins((c) => c - amount);
    return true;
  };

  const buyItem = (id: string, cost: number) => {
    if (!spendCoins(cost)) return false;
    setOwnedItems((o) => [...o, id]);
    return true;
  };

  // ===== Random Event Logic =====
  const triggerRandomEvent = (event: RandomEvent) => {
    // const expiresAt = Date.now() + 60 * 1000; // (Simulation) 1 minute
    setRandomEvent({
      ...event,
      active: true,
      completed: false,
      // expiresAt,
    });
  };

  const completeRandomEvent = () => {
    setRandomEvent((e) => (e ? { ...e, active: false, completed: true } : e));
    setTasks((t) => ({
      ...t,
      randomEventsCompletedWeek: t.randomEventsCompletedWeek + 1,
    }));
  };

  return (
    <GameContext.Provider
      value={{
        coins,
        completedQuizzes,
        tasks,
        ownedItems,
        equippedCharacter,
        markQuizCompleted,
        claimDailyLogin,
        claimQuiz1Reward,
        claimQuiz3Reward,
        claimWeeklyLogin5,
        claimWeeklyQuiz,
        claimWeeklyEvent1,
        claimWeeklyEvent3,
        hasUnclaimedTasks,
        spendCoins,
        buyItem,
        equipCharacter: setEquippedCharacter,
        randomEvent,
        triggerRandomEvent,
        completeRandomEvent,
        setCurrentUser,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used inside GameProvider");
  return ctx;
}
