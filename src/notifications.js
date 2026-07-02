import { Platform } from "react-native";
import { isRunningInExpoGo } from "expo";

import dateUtils from "./dateUtils";
import { loadReminderIds, saveReminderIds } from "./storage";

const { addDays, getCurrentCycle, parseLocalDate } = dateUtils;

const REMINDER_CHANNEL_ID = "cycle-reminders";
const REMINDER_COUNT = 12;

let notificationsModulePromise = null;

function canUseNativeNotifications() {
  return !(Platform.OS === "android" && isRunningInExpoGo());
}

async function getNotificationsModule() {
  if (!canUseNativeNotifications()) {
    return null;
  }

  if (!notificationsModulePromise) {
    notificationsModulePromise = import("expo-notifications")
      .then((module) => {
        module.setNotificationHandler({
          handleNotification: async () => ({
            shouldShowAlert: true,
            shouldShowBanner: true,
            shouldShowList: true,
            shouldPlaySound: false,
            shouldSetBadge: false
          })
        });

        return module;
      })
      .catch(() => null);
  }

  return notificationsModulePromise;
}

async function ensureAndroidChannel() {
  if (Platform.OS !== "android") {
    return;
  }

  const Notifications = await getNotificationsModule();
  if (!Notifications) {
    return;
  }

  await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL_ID, {
    name: "周期结算提醒",
    importance: Notifications.AndroidImportance.DEFAULT,
    vibrationPattern: [0, 180, 120, 180],
    lightColor: "#7EF7C1"
  });
}

export async function getNotificationPermissionStatus() {
  if (!canUseNativeNotifications()) {
    return "expo-go-unavailable";
  }

  try {
    const Notifications = await getNotificationsModule();
    if (!Notifications) {
      return "unavailable";
    }

    const permission = await Notifications.getPermissionsAsync();
    return permission.status || "unknown";
  } catch (error) {
    return "unavailable";
  }
}

export async function requestNotificationPermission() {
  if (!canUseNativeNotifications()) {
    return false;
  }

  try {
    await ensureAndroidChannel();

    const Notifications = await getNotificationsModule();
    if (!Notifications) {
      return false;
    }

    const current = await Notifications.getPermissionsAsync();
    if (current.status === "granted") {
      return true;
    }

    const requested = await Notifications.requestPermissionsAsync();
    return requested.status === "granted";
  } catch (error) {
    return false;
  }
}

export async function cancelCycleReminder() {
  const reminderIds = await loadReminderIds();
  const Notifications = await getNotificationsModule();

  if (!Notifications) {
    await saveReminderIds([]);
    return;
  }

  await Promise.all(
    reminderIds.map((id) =>
      Notifications.cancelScheduledNotificationAsync(id).catch(() => null)
    )
  );

  await saveReminderIds([]);
}

function setReminderClock(date, hour, minute) {
  const reminder = new Date(date.getTime());
  reminder.setHours(Number(hour) || 0, Number(minute) || 0, 0, 0);
  return reminder;
}

export function getNextCycleReminderDate(settings, fromDate = new Date()) {
  const payday = settings?.payday ?? 15;
  const hour = settings?.cycleReminderHour ?? 21;
  const minute = settings?.cycleReminderMinute ?? 0;
  const now = new Date(fromDate);
  const currentCycle = getCurrentCycle(now, payday);

  let reminder = setReminderClock(
    parseLocalDate(currentCycle.endDate),
    hour,
    minute
  );

  if (reminder.getTime() <= now.getTime()) {
    const nextCycle = getCurrentCycle(addDays(currentCycle.endDate, 1), payday);
    reminder = setReminderClock(parseLocalDate(nextCycle.endDate), hour, minute);
  }

  return reminder;
}

function getUpcomingReminderDates(settings, count = REMINDER_COUNT) {
  const dates = [];
  let cursor = new Date();

  for (let index = 0; index < count; index += 1) {
    const nextReminder = getNextCycleReminderDate(settings, cursor);
    dates.push(nextReminder);
    cursor = new Date(nextReminder.getTime() + 60 * 1000);
  }

  return dates;
}

function buildDateTrigger(date, Notifications) {
  if (Notifications.SchedulableTriggerInputTypes?.DATE) {
    return {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date,
      channelId: Platform.OS === "android" ? REMINDER_CHANNEL_ID : undefined
    };
  }

  return date;
}

export async function scheduleCycleReminder(settings) {
  await cancelCycleReminder();

  if (!settings?.cycleReminderEnabled) {
    return [];
  }

  const Notifications = await getNotificationsModule();
  if (!Notifications) {
    return [];
  }

  const hasPermission = await requestNotificationPermission();
  if (!hasPermission) {
    return [];
  }

  const reminderDates = getUpcomingReminderDates(settings);
  const scheduledIds = [];

  for (const reminderDate of reminderDates) {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: "本周期快乐余额结算啦",
        body: "点开看看你这个周期省下了多少钱。",
        data: {
          kind: "cycle-reminder"
        }
      },
      trigger: buildDateTrigger(reminderDate, Notifications)
    });

    scheduledIds.push(id);
  }

  await saveReminderIds(scheduledIds);
  return reminderDates;
}

export function generatePraiseMessage(remaining, budget, spent = 0) {
  const safeBudget = Math.max(1, Number(budget) || 700);
  const safeRemaining = Math.round(Number(remaining) || 0);
  const ratio = safeRemaining / safeBudget;

  if (safeRemaining < 0) {
    return `这个周期快乐体验多用了 ${Math.abs(safeRemaining)} 元。你把它们都记住了，下一周期我们轻轻重来。`;
  }

  if (ratio >= 0.5) {
    return `这个周期你还剩 ${safeRemaining} 元。没硬花、没乱冲，你很稳。`;
  }

  if (ratio >= 0.18) {
    return `这个周期你还剩 ${safeRemaining} 元。快乐有被认真安排，钱包也被好好照顾了。`;
  }

  return `这个周期还剩 ${safeRemaining} 元。你把快乐额度用在了真实体验上，也记得很清楚。`;
}
