import React from "react";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, View } from "react-native";

import { colors, shadows } from "../theme";

function formatAmount(value) {
  const number = Number(value) || 0;
  return Number.isInteger(number) ? String(number) : number.toFixed(2);
}

export default function BudgetCard({ budget, cycle, remaining, spent }) {
  const progress = Math.min(1, Math.max(0, spent / Math.max(1, budget)));
  const displayRemaining = Math.max(0, remaining);

  return (
    <View style={styles.card}>
      <Text style={styles.eyebrow}>当前周期</Text>
      <Text style={styles.cycle}>
        {cycle.startDate} 至 {cycle.endDate}
      </Text>

      <LinearGradient
        colors={["#F7F2FF", "#FFFFFF", "#EEF6FF"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.balancePanel}
      >
        <View>
          <Text style={styles.balanceLabel}>本周期快乐余额</Text>
          <Text style={styles.balanceValue}>{formatAmount(displayRemaining)} 元</Text>
        </View>
      </LinearGradient>

      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>本周期预算</Text>
          <Text style={styles.statValue}>{formatAmount(budget)} 元</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>已经享受</Text>
          <Text style={styles.statValue}>{formatAmount(spent)} 元</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>还能快乐</Text>
          <Text style={styles.statValue}>{formatAmount(displayRemaining)} 元</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    padding: 16,
    ...shadows.card
  },
  eyebrow: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: "800"
  },
  cycle: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: "700",
    marginTop: 5
  },
  balancePanel: {
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 16,
    padding: 16
  },
  balanceLabel: {
    color: colors.textMuted,
    fontSize: 13
  },
  balanceValue: {
    color: colors.text,
    fontSize: 40,
    fontWeight: "900",
    letterSpacing: 0,
    marginTop: 2
  },
  progressTrack: {
    backgroundColor: colors.primarySoft,
    borderRadius: 999,
    height: 12,
    marginTop: 18,
    overflow: "hidden"
  },
  progressFill: {
    backgroundColor: colors.primary,
    borderRadius: 999,
    height: "100%"
  },
  statsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 16
  },
  statBox: {
    backgroundColor: colors.surfaceSoft,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    minHeight: 66,
    padding: 10
  },
  statLabel: {
    color: colors.textSoft,
    fontSize: 11,
    fontWeight: "700"
  },
  statValue: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "900",
    marginTop: 8
  }
});
