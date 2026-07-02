import React, { useCallback, useEffect, useState } from "react";
import { LinearGradient } from "expo-linear-gradient";
import {
  ActivityIndicator,
  AppState,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";

import HomeScreen from "./src/screens/HomeScreen";
import HistoryScreen from "./src/screens/HistoryScreen";
import SettingsScreen from "./src/screens/SettingsScreen";
import {
  DEFAULT_SETTINGS,
  loadRecords,
  loadSettings,
  saveRecords,
  saveSettings
} from "./src/storage";
import {
  cancelCycleReminder,
  getNotificationPermissionStatus,
  requestNotificationPermission,
  scheduleCycleReminder
} from "./src/notifications";
import {
  OPENING_QUOTES,
  SUCCESS_PRAISES,
  pickRandomText
} from "./src/copywriting";
import { colors, shadows } from "./src/theme";

const TABS = [
  { key: "home", label: "首页" },
  { key: "history", label: "历史" },
  { key: "settings", label: "设置" }
];

export default function App() {
  const [activeTab, setActiveTab] = useState("home");
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [records, setRecords] = useState([]);
  const [permissionStatus, setPermissionStatus] = useState("unknown");
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState("");
  const [openingQuote, setOpeningQuote] = useState(() =>
    pickRandomText(OPENING_QUOTES, "快乐可以被允许，余额也可以被看见。")
  );

  const showToast = useCallback((message) => {
    setToast(message);
    setTimeout(() => setToast(""), 2400);
  }, []);

  const reloadLocalData = useCallback(async () => {
    const [nextSettings, nextRecords, nextPermissionStatus] = await Promise.all([
      loadSettings(),
      loadRecords(),
      getNotificationPermissionStatus()
    ]);
    setSettings(nextSettings);
    setRecords(nextRecords);
    setPermissionStatus(nextPermissionStatus);
    return nextSettings;
  }, []);

  useEffect(() => {
    let mounted = true;

    async function boot() {
      const nextSettings = await reloadLocalData();
      const hasPermission = await requestNotificationPermission();

      if (!mounted) {
        return;
      }

      setPermissionStatus(hasPermission ? "granted" : await getNotificationPermissionStatus());

      if (nextSettings.cycleReminderEnabled) {
        await scheduleCycleReminder(nextSettings);
      }

      if (mounted) {
        setReady(true);
      }
    }

    boot();

    return () => {
      mounted = false;
    };
  }, [reloadLocalData]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", async (state) => {
      if (state === "active") {
        setOpeningQuote(
          pickRandomText(OPENING_QUOTES, "快乐可以被允许，余额也可以被看见。")
        );
        const nextSettings = await reloadLocalData();
        if (nextSettings.cycleReminderEnabled) {
          await scheduleCycleReminder(nextSettings);
        }
      }
    });

    return () => subscription.remove();
  }, [reloadLocalData]);

  const handleAddRecord = useCallback(
    async (draft) => {
      const newRecord = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        amount: Number(draft.amount),
        note: draft.note.trim() || "其他快乐",
        date: draft.date,
        createdAt: new Date().toISOString()
      };

      const nextRecords = [newRecord, ...records];
      setRecords(nextRecords);
      await saveRecords(nextRecords);
      showToast(pickRandomText(SUCCESS_PRAISES, "这笔已经替你记住了。"));
      return true;
    },
    [records, showToast]
  );

  const handleDeleteRecord = useCallback(
    async (recordId) => {
      const nextRecords = records.filter((record) => record.id !== recordId);
      setRecords(nextRecords);
      await saveRecords(nextRecords);
      showToast("删掉了，余额也重新算好了。");
    },
    [records, showToast]
  );

  const handleSaveSettings = useCallback(
    async (nextSettings) => {
      const savedSettings = await saveSettings(nextSettings);
      setSettings(savedSettings);

      if (savedSettings.cycleReminderEnabled) {
        await scheduleCycleReminder(savedSettings);
      } else {
        await cancelCycleReminder();
      }

      setPermissionStatus(await getNotificationPermissionStatus());
      showToast("设置已经收好啦。");
    },
    [showToast]
  );

  const handleClearRecords = useCallback(async () => {
    setRecords([]);
    await saveRecords([]);
    showToast("记录已经清空，快乐可以重新开始。");
  }, [showToast]);

  if (!ready) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" />
        <LinearGradient
          colors={[colors.backgroundStart, colors.backgroundMid, colors.backgroundEnd]}
          style={styles.gradient}
        >
        <View style={styles.loading}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.loadingText}>正在打开快乐预算...</Text>
        </View>
        </LinearGradient>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <LinearGradient
        colors={[colors.backgroundStart, colors.backgroundMid, colors.backgroundEnd]}
        style={styles.gradient}
      >
      <View style={styles.appShell}>
        <View style={styles.header}>
          <View>
            <Text style={styles.kicker}>Personal Joy Budget</Text>
            <Text style={styles.title}>快乐预算</Text>
          </View>
          <Text style={styles.headerNote}>{openingQuote}</Text>
        </View>

        {toast ? <Text style={styles.toast}>{toast}</Text> : null}

        <View style={styles.screenSlot}>
          {activeTab === "home" ? (
            <HomeScreen
              records={records}
              settings={settings}
              onAddRecord={handleAddRecord}
              onDeleteRecord={handleDeleteRecord}
            />
          ) : null}

          {activeTab === "history" ? (
            <HistoryScreen records={records} settings={settings} />
          ) : null}

          {activeTab === "settings" ? (
            <SettingsScreen
              onClearRecords={handleClearRecords}
              onSaveSettings={handleSaveSettings}
              permissionStatus={permissionStatus}
              settings={settings}
            />
          ) : null}
        </View>

        <View style={styles.tabs}>
          {TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                activeOpacity={0.82}
                onPress={() => setActiveTab(tab.key)}
                style={[styles.tabButton, isActive && styles.tabButtonActive]}
              >
                <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.backgroundStart
  },
  gradient: {
    flex: 1
  },
  appShell: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 12
  },
  header: {
    alignItems: "flex-end",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10
  },
  kicker: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0
  },
  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: "900",
    letterSpacing: 0,
    marginTop: 2
  },
  headerNote: {
    color: colors.textMuted,
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    marginLeft: 18,
    textAlign: "right"
  },
  screenSlot: {
    flex: 1
  },
  tabs: {
    backgroundColor: "rgba(255, 255, 255, 0.88)",
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    gap: 8,
    marginBottom: 10,
    padding: 6,
    ...shadows.soft
  },
  tabButton: {
    alignItems: "center",
    borderRadius: 6,
    flex: 1,
    minHeight: 44,
    justifyContent: "center"
  },
  tabButtonActive: {
    backgroundColor: colors.primary
  },
  tabText: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: "800"
  },
  tabTextActive: {
    color: "#FFFFFF"
  },
  toast: {
    backgroundColor: colors.successBg,
    borderColor: colors.successBorder,
    borderRadius: 8,
    borderWidth: 1,
    color: colors.successText,
    fontSize: 13,
    marginBottom: 10,
    overflow: "hidden",
    paddingHorizontal: 12,
    paddingVertical: 10,
    textAlign: "center"
  },
  loading: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center"
  },
  loadingText: {
    color: colors.textMuted,
    marginTop: 14
  }
});
