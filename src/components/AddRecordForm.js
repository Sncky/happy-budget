import React, { useState } from "react";
import { LinearGradient } from "expo-linear-gradient";
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";

import CalendarDatePicker from "./CalendarDatePicker";
import { DEFAULT_SUBMIT_BUTTON_TEXT } from "../copywriting";
import dateUtils from "../dateUtils";
import { colors, shadows } from "../theme";

const { isValidDateKey, toDateKey } = dateUtils;

export default function AddRecordForm({
  onSubmit,
  submitButtonText = DEFAULT_SUBMIT_BUTTON_TEXT
}) {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(toDateKey(new Date()));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleAmountChange = (value) => {
    const sanitized = value
      .replace(/[^\d.]/g, "")
      .replace(/(\..*)\./g, "$1");
    setAmount(sanitized);
  };

  async function handleSubmit() {
    const parsedAmount = Number(amount);

    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError("金额填一个大于 0 的数字就好。");
      return;
    }

    if (!isValidDateKey(date)) {
      setError("请选择一个日期。");
      return;
    }

    setSaving(true);
    setError("");

    const ok = await onSubmit({
      amount: parsedAmount,
      note,
      date
    });

    setSaving(false);

    if (ok) {
      setAmount("");
      setNote("");
      setDate(toDateKey(new Date()));
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.card}
    >
      <View style={styles.titleRow}>
        <View>
          <Text style={styles.title}>新增一笔记录</Text>
          <Text style={styles.subtitle}>这笔先记上，不审判</Text>
        </View>
      </View>

      <Text style={styles.label}>金额</Text>
      <View style={styles.amountRow}>
        <TextInput
          keyboardType="decimal-pad"
          onChangeText={handleAmountChange}
          placeholder="68"
          placeholderTextColor={colors.textSoft}
          style={[styles.input, styles.amountInput]}
          value={amount}
        />
        <Text style={styles.unit}>元</Text>
      </View>

      <Text style={styles.label}>备注</Text>
      <TextInput
        onChangeText={setNote}
        placeholder="游戏充值、买小工具、奶茶、电影、抽卡、其他"
        placeholderTextColor={colors.textSoft}
        style={styles.input}
        value={note}
      />

      <CalendarDatePicker value={date} onChange={setDate} />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TouchableOpacity
        activeOpacity={0.86}
        disabled={saving}
        onPress={handleSubmit}
        style={[styles.submitButton, saving && styles.submitButtonDisabled]}
      >
        <LinearGradient
          colors={[colors.primary, colors.primaryDeep]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.submitGradient}
        >
          <Text style={styles.submitText}>
            {saving ? "正在记..." : submitButtonText}
          </Text>
        </LinearGradient>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 14,
    padding: 16,
    ...shadows.card
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900"
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 4
  },
  label: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "800",
    marginBottom: 7,
    marginTop: 11
  },
  input: {
    backgroundColor: colors.surfaceSoft,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    color: colors.text,
    fontSize: 15,
    minHeight: 48,
    paddingHorizontal: 13
  },
  amountRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10
  },
  amountInput: {
    flex: 1,
    fontSize: 22,
    fontWeight: "900"
  },
  unit: {
    color: colors.primary,
    fontSize: 18,
    fontWeight: "900",
    width: 28
  },
  error: {
    color: colors.danger,
    fontSize: 12,
    marginTop: 10
  },
  submitButton: {
    ...shadows.button,
    borderRadius: 8,
    marginTop: 16,
    overflow: "hidden"
  },
  submitGradient: {
    alignItems: "center",
    borderRadius: 8,
    justifyContent: "center",
    minHeight: 50
  },
  submitButtonDisabled: {
    opacity: 0.65
  },
  submitText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "900"
  }
});
