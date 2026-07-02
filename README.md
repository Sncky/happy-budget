# 快乐预算

一个本地运行的 Expo 手机 App，用来低摩擦记录每周期 700 元快乐预算。

## 文件结构

- `App.js`：App 入口、底部导航、加载本地数据、保存记录和设置。
- `src/dateUtils.js`：预算周期、上个周期、最后一天、日期校验等工具函数。
- `src/storage.js`：AsyncStorage 本地存储，保存设置和记录。
- `src/notifications.js`：本地通知权限、结算提醒安排、夸夸文案。
- `src/components/BudgetCard.js`：首页预算余额卡片。
- `src/components/AddRecordForm.js`：新增金额、备注、日期的表单。
- `src/components/RecordList.js`：记录列表和删除按钮。
- `src/screens/HomeScreen.js`：首页体验。
- `src/screens/HistoryScreen.js`：当前周期、上个周期、全部记录。
- `src/screens/SettingsScreen.js`：预算、发薪日、提醒开关和提醒时间。

## 使用

```bash
npm install
npm run start
```

启动后，用手机安装 Expo Go，扫描终端里的二维码即可预览。

## 本地数据

数据保存在手机本机的 AsyncStorage 里：

- `@happy_budget/settings`
- `@happy_budget/records`
- `@happy_budget/cycle_reminder_ids`

App 没有服务器、登录、云同步或 AI API。
