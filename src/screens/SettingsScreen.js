import React, { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";

import { colors, shadows } from "../theme";

function numericOnly(value) {
  return value.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1");
}

function integerOnly(value) {
  return value.replace(/[^\d]/g, "");
}

export default function SettingsScreen({
  onClearRecords,
  onSaveSettings,
  permissionStatus,
  settings
}) {
  const [budgetAmount, setBudgetAmount] = useState(String(settings.budgetAmount));
  const [payday, setPayday] = useState(String(settings.payday));
  const [cycleReminderEnabled, setCycleReminderEnabled] = useState(
    settings.cycleReminderEnabled
  );
  const [cycleReminderHour, setCycleReminderHour] = useState(
    String(settings.cycleReminderHour)
  );
  const [cycleReminderMinute, setCycleReminderMinute] = useState(
    String(settings.cycleReminderMinute)
  );
  const [submitButtonText, setSubmitButtonText] = useState(
    settings.submitButtonText
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setBudgetAmount(String(settings.budgetAmount));
    setPayday(String(settings.payday));
    setCycleReminderEnabled(settings.cycleReminderEnabled);
    setCycleReminderHour(String(settings.cycleReminderHour));
    setCycleReminderMinute(String(settings.cycleReminderMinute));
    setSubmitButtonText(settings.submitButtonText);
  }, [settings]);

  async function handleSave() {
    const nextBudget = Number(budgetAmount);
    const nextPayday = Number(payday);
    const nextHour = Number(cycleReminderHour);
    const nextMinute = Number(cycleReminderMinute);

    if (!Number.isFinite(nextBudget) || nextBudget <= 0) {
      setError("预算填一个大于 0 的数字。");
      return;
    }

    if (!Number.isInteger(nextPayday) || nextPayday < 1 || nextPayday > 31) {
      setError("发薪日填 1 到 31 之间的数字。");
      return;
    }

    if (!Number.isInteger(nextHour) || nextHour < 0 || nextHour > 23) {
      setError("提醒小时填 0 到 23。");
      return;
    }

    if (!Number.isInteger(nextMinute) || nextMinute < 0 || nextMinute > 59) {
      setError("提醒分钟填 0 到 59。");
      return;
    }

    const nextSubmitButtonText = submitButtonText.trim();
    if (!nextSubmitButtonText) {
      setError("按钮文案留一句你喜欢的短句就好。");
      return;
    }

    setSaving(true);
    setError("");

    await onSaveSettings({
      budgetAmount: nextBudget,
      payday: nextPayday,
      cycleReminderEnabled,
      cycleReminderHour: nextHour,
      cycleReminderMinute: nextMinute,
      submitButtonText: nextSubmitButtonText
    });

    setSaving(false);
  }

  function confirmClearRecords() {
    Alert.alert("清空全部记录？", "设置会保留，已经记下的记录会被清空。", [
      { text: "先不清", style: "cancel" },
      {
        text: "清空记录",
        style: "destructive",
        onPress: onClearRecords
      }
    ]);
  }

  const permissionText =
    permissionStatus === "expo-go-unavailable"
      ? "Expo Go 预览模式暂不支持 Android 结算提醒，记录功能照常可用"
      : permissionStatus === "granted"
        ? "通知权限已开启"
        : "通知权限未开启，App 会安静地继续工作";

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      style={styles.screen}
    >
      <View style={styles.card}>
        <Text style={styles.title}>预算设置</Text>

        <Text style={styles.label}>每周期预算</Text>
        <View style={styles.inputRow}>
          <TextInput
            keyboardType="decimal-pad"
            onChangeText={(value) => setBudgetAmount(numericOnly(value))}
            placeholder="700"
            placeholderTextColor={colors.textSoft}
            style={[styles.input, styles.flexInput]}
            value={budgetAmount}
          />
          <Text style={styles.unit}>元</Text>
        </View>

        <Text style={styles.label}>发薪日 / 刷新日</Text>
        <View style={styles.inputRow}>
          <TextInput
            keyboardType="number-pad"
            onChangeText={(value) => setPayday(integerOnly(value))}
            placeholder="15"
            placeholderTextColor={colors.textSoft}
            style={[styles.input, styles.flexInput]}
            value={payday}
          />
          <Text style={styles.unit}>号</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>文案设置</Text>

        <Text style={styles.label}>提交按钮文案</Text>
        <TextInput
          maxLength={18}
          onChangeText={setSubmitButtonText}
          placeholder="记上，不审判"
          placeholderTextColor={colors.textSoft}
          style={styles.input}
          value={submitButtonText}
        />
        <Text style={styles.helper}>
          可以换成「快乐入账」「老板批准」「先记上再说」这类短句。
        </Text>
      </View>

      <View style={styles.card}>
        <View style={styles.switchRow}>
          <View style={styles.switchCopy}>
            <Text style={styles.title}>周期结算提醒</Text>
            <Text style={styles.helper}>{permissionText}</Text>
          </View>
          <Switch
            onValueChange={setCycleReminderEnabled}
            thumbColor={cycleReminderEnabled ? "#FFFFFF" : "#B7B0C7"}
            trackColor={{ false: colors.borderStrong, true: colors.primary }}
            value={cycleReminderEnabled}
          />
        </View>

        <Text style={styles.label}>提醒时间</Text>
        <View style={styles.timeRow}>
          <TextInput
            keyboardType="number-pad"
            onChangeText={(value) => setCycleReminderHour(integerOnly(value))}
            placeholder="21"
            placeholderTextColor={colors.textSoft}
            style={[styles.input, styles.timeInput]}
            value={cycleReminderHour}
          />
          <Text style={styles.timeColon}>:</Text>
          <TextInput
            keyboardType="number-pad"
            onChangeText={(value) => setCycleReminderMinute(integerOnly(value))}
            placeholder="00"
            placeholderTextColor={colors.textSoft}
            style={[styles.input, styles.timeInput]}
            value={cycleReminderMinute}
          />
        </View>

        <Text style={styles.helper}>
          默认会在本周期最后一晚提醒一次，例如发薪日是 15 号时，提醒日是 14 号。
        </Text>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TouchableOpacity
        activeOpacity={0.86}
        disabled={saving}
        onPress={handleSave}
        style={[styles.saveButton, saving && styles.saveButtonDisabled]}
      >
        <Text style={styles.saveText}>{saving ? "保存中..." : "保存设置"}</Text>
      </TouchableOpacity>

      <TouchableOpacity
        activeOpacity={0.86}
        onPress={confirmClearRecords}
        style={styles.clearButton}
      >
        <Text style={styles.clearText}>清空全部记录</Text>
      </TouchableOpacity>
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
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 14,
    padding: 16,
    ...shadows.card
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900"
  },
  label: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "800",
    marginBottom: 7,
    marginTop: 14
  },
  inputRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10
  },
  flexInput: {
    flex: 1
  },
  input: {
    backgroundColor: colors.surfaceSoft,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    color: colors.text,
    fontSize: 16,
    minHeight: 48,
    paddingHorizontal: 13
  },
  unit: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: "900",
    width: 28
  },
  switchRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  switchCopy: {
    flex: 1,
    paddingRight: 14
  },
  helper: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 7
  },
  timeRow: {
    alignItems: "center",
    flexDirection: "row"
  },
  timeInput: {
    textAlign: "center",
    width: 72
  },
  timeColon: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "900",
    paddingHorizontal: 10
  },
  error: {
    color: colors.danger,
    fontSize: 13,
    marginBottom: 10
  },
  saveButton: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: 8,
    justifyContent: "center",
    minHeight: 50,
    ...shadows.button
  },
  saveButtonDisabled: {
    opacity: 0.65
  },
  saveText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "900"
  },
  clearButton: {
    alignItems: "center",
    backgroundColor: colors.dangerBg,
    borderColor: colors.dangerBorder,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: "center",
    marginTop: 12,
    minHeight: 46
  },
  clearText: {
    color: colors.danger,
    fontSize: 14,
    fontWeight: "900"
  }
});
