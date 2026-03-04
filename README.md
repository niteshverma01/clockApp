# Clock App

A React Native alarm clock app built with Expo + TypeScript + NativeWind.

## Overview

This app provides:
- Alarm management (create, edit, enable/disable, delete)
- Local notification scheduling for repeating alarms by weekday
- Ringing flow with snooze and dismiss actions
- Live clock screen with world clock cards
- Preset/custom countdown timer
- Stopwatch with lap tracking
- Themed UI (dark/light) with bottom-tab navigation

## Tech Stack

- Expo SDK 54
- React Native 0.81 + React 19
- TypeScript (strict mode)
- NativeWind + Tailwind CSS
- Expo Notifications (`expo-notifications`)
- Expo Audio (`expo-av`)
- AsyncStorage persistence
- `@gorhom/bottom-sheet` for quick actions

## Project Structure

```text
.
|-- App.tsx                         # App bootstrap (providers, fonts, init services)
|-- app.json                        # Expo app config and package id
|-- eas.json                        # EAS build profiles
|-- global.css                      # NativeWind stylesheet input
|-- src
|   |-- controllers                 # State/logic hooks
|   |   |-- useAppController.ts
|   |   |-- useAlarmController.ts
|   |   |-- useClockController.ts
|   |   |-- useTimerController.ts
|   |   \-- useStopwatchController.ts
|   |-- core
|   |   |-- audio/soundManager.ts   # Touch + alarm sounds
|   |   \-- notifications/alarmNotifications.ts
|   |-- models                      # Shared types + seed data
|   \-- views                       # Screens and presentational components
```

## Prerequisites

Install before running:
- Node.js 18+
- npm 9+
- Expo CLI (optional globally; `npx expo` works)
- Android Studio (for Android emulator/builds)
- Xcode (macOS only, for iOS builds)

## Setup

```bash
npm install
```

## Run Locally

Start Expo:

```bash
npm run start
```

Run on Android (native project is present):

```bash
npm run android
```

Run on iOS:

```bash
npm run ios
```

Run web preview:

```bash
npm run web
```

## App Workflow

### 1) App startup

`App.tsx` does three key things:
- Loads Google fonts used by the UI.
- Initializes notification permissions/channel.
- Initializes audio mode for touch/alarm sounds.

After startup, `AppView` handles navigation and rendering.

### 2) Navigation and screen state

`useAppController` stores `activeScreen`:
- `alarm`
- `clock`
- `timer`
- `stopwatch`
- `add`
- `ringing`

`BottomTabBar` switches among main tabs.

### 3) Alarm data flow

`useAlarmController` is the core alarm state manager:
- Persists alarms in AsyncStorage key `@alarm_app/alarms`.
- Hydrates alarms on app launch.
- Schedules or cancels notifications whenever alarm state changes.
- Computes next alarm summary text for the Alarm screen.

Actions:
- `addAlarm(payload)`
- `updateAlarm(id, payload)`
- `toggleAlarm(id)`
- `deleteAlarm(id)`
- `scheduleSnooze(label, snoozeMinutes)`

### 4) Notification scheduling flow

`src/core/notifications/alarmNotifications.ts`:
- Requests notification permission.
- Creates Android channel `alarms` with max importance.
- Schedules weekly repeating notifications for selected weekdays.
- Supports one-time snooze notification using time interval trigger.
- Skips full scheduling in Expo Go with warning (development build recommended).

### 5) Ringing flow

In `AppView`:
- A 1-second loop checks if current time matches any enabled alarm/day.
- Match opens `RingingScreen`.
- User can snooze (`scheduleSnooze`) until snooze limit is exhausted, or dismiss to return to Alarm.

### 6) Timer and stopwatch flow

- `useTimerController` handles presets, custom minutes (1..180), run/pause, reset, progress.
- `useStopwatchController` handles millisecond ticks, lap capture, best/worst lap tone.

## Styling Workflow

NativeWind setup:
- `global.css` is loaded in `App.tsx`.
- `metro.config.js` wraps Expo config with `withNativeWind`.
- `babel.config.js` includes `nativewind/babel` and worklets plugin.
- `tailwind.config.js` defines theme colors + font mappings.

When adding UI:
1. Add or reuse Tailwind tokens in `tailwind.config.js`.
2. Build components in `src/views/components`.
3. Compose screens in `src/views/screens`.
4. Keep business logic in controllers, not screen JSX.

## Build and Release Workflow (EAS)

`eas.json` profiles:
- `development`: internal distribution + dev client
- `preview`: internal distribution
- `production`: auto increment build number

Typical flow:

```bash
npx eas login
npx eas build --platform android --profile development
npx eas build --platform android --profile preview
npx eas build --platform android --profile production
```

For submission:

```bash
npx eas submit --platform android --profile production
```

## Important Notes

- Notifications are limited in Expo Go; use development builds for reliable alarm behavior.
- Alarm audio is local (`assets/sounds/alarm.wav`) and loops during ringing mode.
- Touch feedback sound is debounced (~80ms) to avoid rapid replay artifacts.

## Troubleshooting

If Metro cache causes odd behavior:

```bash
npx expo start -c
```

If Android build fails after dependency changes:

```bash
cd android
./gradlew clean
```

## Future Improvements

- Add unit tests for controller hooks.
- Add integration tests for alarm scheduling.
- Support background/headless alarm triggering for stricter reliability.
- Replace static world clock seed with live timezone calculations.

## License

Add your preferred license here (MIT/Apache-2.0/etc.).
