import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

// ── Config ────────────────────────────────────────────────────────────────────
const DAILY_GOAL = 8; // glasses
const STORAGE_KEY = "@water_tracker";

// ── Helpers ───────────────────────────────────────────────────────────────────
const todayString = () => new Date().toISOString().split("T")[0]; // "YYYY-MM-DD"

// ── WaterBottle ───────────────────────────────────────────────────────────────
function WaterBottle({ count, goal }) {
  const pct = Math.min(count / goal, 1);
  const animVal = useRef(new Animated.Value(pct)).current;
  const { width } = Dimensions.get("window");
  const bottleH = width * 0.72;
  const bottleW = width * 0.44;

  useEffect(() => {
    Animated.spring(animVal, {
      toValue: pct,
      useNativeDriver: false,
      friction: 6,
    }).start();
  }, [pct]);

  const fillH = animVal.interpolate({
    inputRange: [0, 1],
    outputRange: [0, bottleH * 0.78],
  });
  const fillColor = animVal.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ["#93c5fd", "#3b82f6", "#1d4ed8"],
  });

  return (
    <View style={[styles.bottleWrap, { width: bottleW, height: bottleH }]}>
      {/* Bottle outline */}
      <View style={[styles.bottleOuter, { width: bottleW, height: bottleH }]}>
        {/* Cap */}
        <View style={[styles.bottleCap, { width: bottleW * 0.38 }]} />
        {/* Body */}
        <View
          style={[
            styles.bottleBody,
            { width: bottleW, height: bottleH * 0.86 },
          ]}
        >
          {/* Animated fill */}
          <Animated.View
            style={[
              styles.fill,
              { height: fillH, backgroundColor: fillColor, width: bottleW - 8 },
            ]}
          />
          {/* Wave line */}
          {pct > 0 && pct < 1 && (
            <Animated.View
              style={[
                styles.waveLine,
                { bottom: fillH, backgroundColor: fillColor },
              ]}
            />
          )}
        </View>
      </View>
      {/* Percentage label */}
      <Text style={styles.pctLabel}>{Math.round(pct * 100)}%</Text>
    </View>
  );
}

// ── GlassRow ──────────────────────────────────────────────────────────────────
function GlassRow({ count, goal }) {
  return (
    <View style={styles.glassRow}>
      {Array.from({ length: goal }).map((_, i) => (
        <Text
          key={i}
          style={[styles.glassIcon, i < count && styles.glassIconFilled]}
        >
          🥛
        </Text>
      ))}
    </View>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const bounceAnim = useRef(new Animated.Value(1)).current;

  // ── Load from storage on mount ──
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const { date, glasses } = JSON.parse(raw);
          // Reset if it's a new day
          setCount(date === todayString() ? glasses : 0);
        }
      } catch (e) {
        console.warn("Storage read error:", e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // ── Persist whenever count changes ──
  useEffect(() => {
    if (loading) return;
    AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ date: todayString(), glasses: count }),
    ).catch((e) => console.warn("Storage write error:", e));
  }, [count, loading]);

  // ── Handlers ──
  const addGlass = () => {
    if (count >= DAILY_GOAL) return;
    setCount((c) => c + 1);
    Animated.sequence([
      Animated.spring(bounceAnim, {
        toValue: 1.18,
        useNativeDriver: true,
        friction: 3,
      }),
      Animated.spring(bounceAnim, {
        toValue: 1,
        useNativeDriver: true,
        friction: 5,
      }),
    ]).start();
  };

  const removeGlass = () => {
    if (count <= 0) return;
    setCount((c) => c - 1);
  };

  const reset = () => setCount(0);

  const goalReached = count >= DAILY_GOAL;

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.loadingText}>Loading…</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <Text style={styles.title}>💧 Water Tracker</Text>
      <Text style={styles.subtitle}>
        {goalReached
          ? "🎉 Daily goal reached!"
          : `${count} / ${DAILY_GOAL} glasses today`}
      </Text>

      {/* Bottle */}
      <Animated.View style={{ transform: [{ scale: bounceAnim }] }}>
        <WaterBottle count={count} goal={DAILY_GOAL} />
      </Animated.View>

      {/* Glass icons */}
      <GlassRow count={count} goal={DAILY_GOAL} />

      {/* Buttons */}
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[styles.btn, styles.btnSecondary]}
          onPress={removeGlass}
          disabled={count === 0}
        >
          <Text style={styles.btnText}>− Undo</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.btn,
            styles.btnPrimary,
            goalReached && styles.btnDisabled,
          ]}
          onPress={addGlass}
          disabled={goalReached}
        >
          <Text style={[styles.btnText, styles.btnTextPrimary]}>
            + Add Glass
          </Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity onPress={reset}>
        <Text style={styles.resetText}>Reset</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f172a",
    alignItems: "center",
    paddingTop: 20,
  },
  loadingText: { color: "#94a3b8", marginTop: 40, fontSize: 16 },

  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#f1f5f9",
    letterSpacing: 0.5,
  },
  subtitle: { fontSize: 15, color: "#94a3b8", marginTop: 4, marginBottom: 36 },

  // Bottle
  bottleWrap: { alignItems: "center", marginBottom: 40 },
  bottleOuter: { alignItems: "center", justifyContent: "flex-end" },
  bottleCap: {
    height: 18,
    backgroundColor: "#334155",
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    marginBottom: 2,
  },
  bottleBody: {
    borderRadius: 18,
    borderWidth: 4,
    borderColor: "#334155",
    overflow: "hidden",
    justifyContent: "flex-end",
    alignItems: "center",
    backgroundColor: "#1e293b",
  },
  fill: {
    borderRadius: 12,
    position: "absolute",
    bottom: 0,
  },
  waveLine: {
    position: "absolute",
    height: 3,
    width: "100%",
    opacity: 0.6,
  },
  pctLabel: {
    marginTop: 10,
    fontSize: 18,
    fontWeight: "700",
    color: "#60a5fa",
  },

  // Glass row
  glassRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    marginBottom: 36,
    paddingHorizontal: 20,
  },
  glassIcon: { fontSize: 24, margin: 4, opacity: 0.25 },
  glassIconFilled: { opacity: 1 },

  // Buttons
  buttonRow: { flexDirection: "row", gap: 12, marginBottom: 20 },
  btn: { paddingVertical: 14, paddingHorizontal: 28, borderRadius: 14 },
  btnPrimary: { backgroundColor: "#3b82f6" },
  btnSecondary: {
    backgroundColor: "#1e293b",
    borderWidth: 1,
    borderColor: "#334155",
  },
  btnDisabled: { backgroundColor: "#1e3a5f", opacity: 0.5 },
  btnText: { fontSize: 16, fontWeight: "700", color: "#94a3b8" },
  btnTextPrimary: { color: "#fff" },

  resetText: { color: "#475569", fontSize: 13, marginTop: 4 },
});
