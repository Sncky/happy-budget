import React, { useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import AddRecordForm from "../components/AddRecordForm";
import BudgetCard from "../components/BudgetCard";
import RecordList from "../components/RecordList";
import dateUtils from "../dateUtils";
import { generatePraiseMessage } from "../notifications";
import { colors, shadows } from "../theme";

const { getCurrentCycle, isCycleLastDay, isDateInCycle } = dateUtils;

function sortRecords(records) {
  return [...records].sort((a, b) => {
    const byDate = String(b.date).localeCompare(String(a.date));
    if (byDate !== 0) {
      return byDate;
    }
    return String(b.createdAt).localeCompare(String(a.createdAt));
  });
}

export default function HomeScreen({
  onAddRecord,
  onDeleteRecord,
  records,
  settings
}) {
  const cycle = useMemo(
    () => getCurrentCycle(new Date(), settings.payday),
    [settings.payday]
  );

  const currentRecords = useMemo(
    () =>
      sortRecords(
        records.filter((record) =>
          isDateInCycle(record.date, cycle.startDate, cycle.endDate)
        )
      ),
    [cycle.endDate, cycle.startDate, records]
  );

  const spent = currentRecords.reduce(
    (total, record) => total + Number(record.amount || 0),
    0
  );
  const budget = Number(settings.budgetAmount);
  const remaining = budget - spent;
  const todayIsLastDay = isCycleLastDay(new Date(), settings.payday);

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      style={styles.screen}
    >
      <BudgetCard
        budget={budget}
        cycle={cycle}
        remaining={remaining}
        spent={spent}
      />

      {todayIsLastDay ? (
        <View style={styles.settlementCard}>
          <Text style={styles.settlementTitle}>今天是本周期最后一天。</Text>
          <Text style={styles.settlementText}>
            看看这个周期还剩多少快乐余额。
          </Text>
          <Text style={styles.praiseText}>
            {generatePraiseMessage(remaining, budget, spent)}
          </Text>
        </View>
      ) : null}

      <AddRecordForm
        onSubmit={onAddRecord}
        submitButtonText={settings.submitButtonText}
      />

      <RecordList
        emptyText="还没有记录。等你想起来的时候，轻轻记一下就好。"
        onDeleteRecord={onDeleteRecord}
        records={currentRecords.slice(0, 8)}
        title="本周期最近记录"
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
  settlementCard: {
    backgroundColor: colors.warningBg,
    borderColor: colors.warningBorder,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 14,
    padding: 16,
    ...shadows.soft
  },
  settlementTitle: {
    color: colors.warningText,
    fontSize: 17,
    fontWeight: "900"
  },
  settlementText: {
    color: "#8A7337",
    fontSize: 13,
    lineHeight: 19,
    marginTop: 7
  },
  praiseText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "800",
    lineHeight: 21,
    marginTop: 12
  }
});
