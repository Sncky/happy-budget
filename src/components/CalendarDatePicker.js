import React, { useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import dateUtils from "../dateUtils";
import { colors, shadows } from "../theme";

const { parseLocalDate, toDateKey } = dateUtils;

const WEEKDAYS = ["一", "二", "三", "四", "五", "六", "日"];

function getCalendarCells(year, monthIndex) {
  const firstDay = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const leadingBlanks = (firstDay.getDay() + 6) % 7;
  const cells = [];

  for (let index = 0; index < leadingBlanks; index += 1) {
    cells.push(null);
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(new Date(year, monthIndex, day));
  }

  while (cells.length % 7 !== 0) {
    cells.push(null);
  }

  return cells;
}

function moveMonth(date, offset) {
  return new Date(date.getFullYear(), date.getMonth() + offset, 1);
}

function moveYear(date, offset) {
  return new Date(date.getFullYear() + offset, date.getMonth(), 1);
}

export default function CalendarDatePicker({ label = "日期", onChange, value }) {
  const [open, setOpen] = useState(false);
  const [visibleMonth, setVisibleMonth] = useState(() => parseLocalDate(value));

  const selectedDate = parseLocalDate(value);
  const todayKey = toDateKey(new Date());
  const selectedKey = toDateKey(selectedDate);

  useEffect(() => {
    const nextSelectedDate = parseLocalDate(value);
    setVisibleMonth(
      new Date(nextSelectedDate.getFullYear(), nextSelectedDate.getMonth(), 1)
    );
  }, [value]);

  const cells = useMemo(
    () => getCalendarCells(visibleMonth.getFullYear(), visibleMonth.getMonth()),
    [visibleMonth]
  );

  function chooseDate(date) {
    onChange(toDateKey(date));
    setOpen(false);
  }

  function chooseToday() {
    chooseDate(new Date());
  }

  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity
        activeOpacity={0.86}
        onPress={() => setOpen((current) => !current)}
        style={styles.dateButton}
      >
        <Text style={styles.dateText}>{selectedKey}</Text>
        <Text style={styles.dateHint}>{open ? "收起日历" : "点开日历"}</Text>
      </TouchableOpacity>

      {open ? (
        <View style={styles.calendar}>
          <View style={styles.toolbar}>
            <TouchableOpacity
              activeOpacity={0.78}
              onPress={() => setVisibleMonth((current) => moveYear(current, -1))}
              style={styles.navButton}
            >
              <Text style={styles.navText}>{"<<"}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.78}
              onPress={() => setVisibleMonth((current) => moveMonth(current, -1))}
              style={styles.navButton}
            >
              <Text style={styles.navText}>{"<"}</Text>
            </TouchableOpacity>

            <View style={styles.monthTitleBox}>
              <Text style={styles.monthTitle}>
                {visibleMonth.getFullYear()} 年 {visibleMonth.getMonth() + 1} 月
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.78}
              onPress={() => setVisibleMonth((current) => moveMonth(current, 1))}
              style={styles.navButton}
            >
              <Text style={styles.navText}>{">"}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.78}
              onPress={() => setVisibleMonth((current) => moveYear(current, 1))}
              style={styles.navButton}
            >
              <Text style={styles.navText}>{">>"}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.weekRow}>
            {WEEKDAYS.map((weekday) => (
              <Text key={weekday} style={styles.weekday}>
                {weekday}
              </Text>
            ))}
          </View>

          <View style={styles.daysGrid}>
            {cells.map((cell, index) => {
              if (!cell) {
                return <View key={`blank-${index}`} style={styles.dayCell} />;
              }

              const key = toDateKey(cell);
              const isSelected = key === selectedKey;
              const isToday = key === todayKey;

              return (
                <TouchableOpacity
                  key={key}
                  activeOpacity={0.8}
                  onPress={() => chooseDate(cell)}
                  style={[
                    styles.dayCell,
                    styles.dayButton,
                    isToday && styles.todayButton,
                    isSelected && styles.selectedButton
                  ]}
                >
                  <Text
                    style={[
                      styles.dayText,
                      isToday && styles.todayText,
                      isSelected && styles.selectedText
                    ]}
                  >
                    {cell.getDate()}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            activeOpacity={0.86}
            onPress={chooseToday}
            style={styles.todayAction}
          >
            <Text style={styles.todayActionText}>回到今天</Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "800",
    marginBottom: 7,
    marginTop: 11
  },
  dateButton: {
    alignItems: "center",
    backgroundColor: colors.surfaceSoft,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 48,
    paddingHorizontal: 13
  },
  dateText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "900"
  },
  dateHint: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: "800"
  },
  calendar: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 8,
    padding: 10,
    ...shadows.soft
  },
  toolbar: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6,
    marginBottom: 10
  },
  navButton: {
    alignItems: "center",
    backgroundColor: colors.surfaceLavender,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    height: 34,
    justifyContent: "center",
    width: 34
  },
  navText: {
    color: colors.primaryDeep,
    fontSize: 13,
    fontWeight: "900"
  },
  monthTitleBox: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    minHeight: 34
  },
  monthTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "900"
  },
  weekRow: {
    flexDirection: "row"
  },
  weekday: {
    color: colors.textSoft,
    flex: 1,
    fontSize: 11,
    fontWeight: "900",
    paddingBottom: 7,
    textAlign: "center"
  },
  daysGrid: {
    flexDirection: "row",
    flexWrap: "wrap"
  },
  dayCell: {
    alignItems: "center",
    aspectRatio: 1,
    justifyContent: "center",
    width: `${100 / 7}%`
  },
  dayButton: {
    borderRadius: 8
  },
  todayButton: {
    borderColor: colors.gold,
    borderWidth: 1
  },
  selectedButton: {
    backgroundColor: colors.primary
  },
  dayText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "800"
  },
  todayText: {
    color: colors.primaryDeep
  },
  selectedText: {
    color: "#FFFFFF",
    fontWeight: "900"
  },
  todayAction: {
    alignItems: "center",
    backgroundColor: colors.surfaceLavender,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: "center",
    marginTop: 10,
    minHeight: 38
  },
  todayActionText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: "900"
  }
});
