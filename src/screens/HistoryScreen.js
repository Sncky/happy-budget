import React, { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import RecordList from "../components/RecordList";
import dateUtils from "../dateUtils";
import { colors, shadows } from "../theme";

const { getCurrentCycle, getPreviousCycle, isDateInCycle } = dateUtils;

const FILTERS = [
  { key: "current", label: "当前周期" },
  { key: "previous", label: "上个周期" },
  { key: "all", label: "全部记录" }
];

function sortRecords(records) {
  return [...records].sort((a, b) => {
    const byDate = String(b.date).localeCompare(String(a.date));
    if (byDate !== 0) {
      return byDate;
    }
    return String(b.createdAt).localeCompare(String(a.createdAt));
  });
}

export default function HistoryScreen({ records, settings }) {
  const [filter, setFilter] = useState("current");

  const currentCycle = useMemo(
    () => getCurrentCycle(new Date(), settings.payday),
    [settings.payday]
  );
  const previousCycle = useMemo(
    () => getPreviousCycle(new Date(), settings.payday),
    [settings.payday]
  );

  const visibleRecords = useMemo(() => {
    if (filter === "all") {
      return sortRecords(records);
    }

    const cycle = filter === "previous" ? previousCycle : currentCycle;
    return sortRecords(
      records.filter((record) =>
        isDateInCycle(record.date, cycle.startDate, cycle.endDate)
      )
    );
  }, [currentCycle, filter, previousCycle, records]);

  const cycleLabel =
    filter === "all"
      ? "所有已经记下来的快乐体验"
      : `${filter === "previous" ? previousCycle.startDate : currentCycle.startDate} 至 ${
          filter === "previous" ? previousCycle.endDate : currentCycle.endDate
        }`;

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      style={styles.screen}
    >
      <View style={styles.segmented}>
        {FILTERS.map((item) => {
          const active = item.key === filter;
          return (
            <TouchableOpacity
              key={item.key}
              activeOpacity={0.82}
              onPress={() => setFilter(item.key)}
              style={[styles.segmentButton, active && styles.segmentButtonActive]}
            >
              <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={styles.rangeText}>{cycleLabel}</Text>

      <RecordList
        emptyText="这里暂时没有记录。"
        records={visibleRecords}
        showDelete={false}
        title="记录"
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1
  },
  content: {
    paddingBottom: 22
  },
  segmented: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    gap: 6,
    padding: 6,
    ...shadows.soft
  },
  segmentButton: {
    alignItems: "center",
    borderRadius: 6,
    flex: 1,
    minHeight: 40,
    justifyContent: "center",
    paddingHorizontal: 8
  },
  segmentButtonActive: {
    backgroundColor: colors.primary
  },
  segmentText: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: "800"
  },
  segmentTextActive: {
    color: "#FFFFFF"
  },
  rangeText: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: "700",
    marginTop: 12
  }
});
