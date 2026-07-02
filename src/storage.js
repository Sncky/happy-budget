import AsyncStorage from "@react-native-async-storage/async-storage";

import { DEFAULT_SUBMIT_BUTTON_TEXT } from "./copywriting";

export const DEFAULT_SETTINGS = {
  budgetAmount: 700,
  payday: 15,
  cycleReminderEnabled: true,
  cycleReminderHour: 21,
  cycleReminderMinute: 0,
  submitButtonText: DEFAULT_SUBMIT_BUTTON_TEXT
};

const SETTINGS_KEY = "@happy_budget/settings";
const RECORDS_KEY = "@happy_budget/records";
const REMINDER_IDS_KEY = "@happy_budget/cycle_reminder_ids";

function toPositiveNumber(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : fallback;
}

function toBoundedInteger(value, fallback, min, max) {
  const number = Number(value);
  if (!Number.isFinite(number)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, Math.trunc(number)));
}

function toShortText(value, fallback) {
  const text = String(value || "").trim();
  return text ? text.slice(0, 18) : fallback;
}

export function normalizeSettings(settings = {}) {
  return {
    budgetAmount: toPositiveNumber(
      settings.budgetAmount,
      DEFAULT_SETTINGS.budgetAmount
    ),
    payday: toBoundedInteger(settings.payday, DEFAULT_SETTINGS.payday, 1, 31),
    cycleReminderEnabled: Boolean(settings.cycleReminderEnabled),
    cycleReminderHour: toBoundedInteger(
      settings.cycleReminderHour,
      DEFAULT_SETTINGS.cycleReminderHour,
      0,
      23
    ),
    cycleReminderMinute: toBoundedInteger(
      settings.cycleReminderMinute,
      DEFAULT_SETTINGS.cycleReminderMinute,
      0,
      59
    ),
    submitButtonText: toShortText(
      settings.submitButtonText,
      DEFAULT_SETTINGS.submitButtonText
    )
  };
}

export async function loadSettings() {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return normalizeSettings({ ...DEFAULT_SETTINGS, ...parsed });
  } catch (error) {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings) {
  const normalizedSettings = normalizeSettings({
    ...DEFAULT_SETTINGS,
    ...settings
  });
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(normalizedSettings));
  return normalizedSettings;
}

export async function loadRecords() {
  try {
    const raw = await AsyncStorage.getItem(RECORDS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .filter((record) => record && Number.isFinite(Number(record.amount)))
      .map((record) => ({
        id: String(record.id),
        amount: Number(record.amount),
        note: String(record.note || "其他快乐"),
        date: String(record.date),
        createdAt: String(record.createdAt || "")
      }));
  } catch (error) {
    return [];
  }
}

export async function saveRecords(records) {
  await AsyncStorage.setItem(RECORDS_KEY, JSON.stringify(records));
}

export async function loadReminderIds() {
  try {
    const raw = await AsyncStorage.getItem(REMINDER_IDS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(Boolean) : [];
  } catch (error) {
    return [];
  }
}

export async function saveReminderIds(ids) {
  await AsyncStorage.setItem(REMINDER_IDS_KEY, JSON.stringify(ids));
}
