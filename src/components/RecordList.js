import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { colors, shadows } from "../theme";

function formatAmount(value) {
  const number = Number(value) || 0;
  return Number.isInteger(number) ? String(number) : number.toFixed(2);
}

export default function RecordList({
  emptyText = "这个周期还没有记录。",
  onDeleteRecord,
  records,
  showDelete = true,
  title
}) {
  return (
    <View style={styles.section}>
      {title ? <Text style={styles.title}>{title}</Text> : null}

      {records.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>{emptyText}</Text>
        </View>
      ) : (
        records.map((record) => (
          <View key={record.id} style={styles.record}>
            <View style={styles.recordMain}>
              <Text style={styles.recordDate}>{record.date}</Text>
              <Text numberOfLines={1} style={styles.recordNote}>
                {record.note}
              </Text>
            </View>
            <Text style={styles.amount}>{formatAmount(record.amount)} 元</Text>
            {showDelete ? (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => onDeleteRecord(record.id)}
                style={styles.deleteButton}
              >
                <Text style={styles.deleteText}>删除</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: 14
  },
  title: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "900",
    marginBottom: 10
  },
  emptyBox: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    minHeight: 76,
    justifyContent: "center",
    padding: 14,
    ...shadows.soft
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 13,
    textAlign: "center"
  },
  record: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    marginBottom: 8,
    minHeight: 66,
    paddingHorizontal: 12,
    ...shadows.soft
  },
  recordMain: {
    flex: 1,
    minWidth: 0
  },
  recordDate: {
    color: colors.textSoft,
    fontSize: 12,
    fontWeight: "700"
  },
  recordNote: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "800",
    marginTop: 5
  },
  amount: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: "900",
    marginLeft: 10
  },
  deleteButton: {
    alignItems: "center",
    backgroundColor: colors.dangerBg,
    borderColor: colors.dangerBorder,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: "center",
    marginLeft: 8,
    minHeight: 36,
    paddingHorizontal: 10
  },
  deleteText: {
    color: colors.danger,
    fontSize: 12,
    fontWeight: "900"
  }
});
