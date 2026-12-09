# Bike Maintenance Log

**Track maintenance. Ride safely.**

Bike Maintenance Log is a mobile application designed primarily for bicycle delivery riders and frequent cyclists who depend on their bicycles every day. It helps riders keep track of their bicycle's condition, maintenance history, component replacements and operating expenses in one place.

The project is being developed as an educational and portfolio project, driven by a practical everyday need. It is intended for both conventional and electric bicycles.

## Why this project exists

For delivery riders, a bicycle is more than a means of transportation: it is a working vehicle. Long shifts and frequent riding put considerable wear on brakes, tires, wheels and other components. Electric bicycles also introduce additional maintenance considerations, such as batteries and motors.

Remembering when a component was installed, how far it has traveled or when a repair was last performed becomes increasingly difficult over time. Receipts and repair costs can also accumulate throughout the year, making it harder to understand operating costs or prepare records for an accountant.

Bike Maintenance Log aims to replace scattered notes, receipts and memory with a structured history of the bicycle's working life. Its purpose is to support preventive maintenance, reduce avoidable downtime and help riders make informed decisions about inspections and replacements. It does not replace professional inspections or manufacturer maintenance recommendations.

## How the application works

The application is designed around a single bicycle per device. The rider records the bicycle's total distance and maintains a history of its components, repairs and expenses.

### First-launch setup

The onboarding wizard introduces the application, lets riders choose their expense currency, configure maintenance intervals and the warning threshold, and review their preferences before opening Home. Currency is fixed after setup to avoid reinterpreting existing financial records; maintenance preferences remain editable in Settings. No account or bicycle registration is required during onboarding.

The application uses a dedicated startup entry route and a centralized onboarding navigation guard. The dashboard is not the initial screen when setup is incomplete.

### Bicycle and component lifecycle

The Garage provides a central record of the bicycle, including its identification and purchase information. Individual components have their own installation date and installation mileage. By comparing installation mileage with the bicycle's current total distance, the application can show how far a component has traveled since installation.

When a component is replaced, the previous component is preserved in the replacement history rather than simply overwritten. This makes it possible to review the bicycle's maintenance history over time.

The current prototype tracks front and rear brakes, front and rear wheels, motor and battery. Battery voltage and capacity can also be recorded.

### Repairs and preventive maintenance

Not every service requires a replacement. Riders can record repairs and routine maintenance separately, including the date, mileage, description, notes and whether the work was performed personally or by a repair shop.

Mileage-based maintenance reminders use configurable component intervals and a warning percentage to identify when inspections are approaching or due. Reminders are derived from installation mileage and current bicycle mileage; recording a replacement starts a new component lifecycle. These reminders support, rather than guarantee, safe riding.

### Expenses and financial records

Delivery work involves recurring expenses, from replacement brake pads and tires to repair-shop labor and batteries. The Expenses section provides an annual financial record with transactions grouped by month, year navigation and individual expense details.

An important design goal is to avoid counting the same purchase twice. For example, buying brake pads for ₪80 and installing them personally should result in an expense of ₪80, not two separate charges. If a shop subsequently charges ₪40 for installation, the combined expense should be ₪120.

Garage and expense records are intentionally independent. The Garage records mechanical events, while Expenses is the sole source of financial records. Service and replacement records do not automatically create expenses. Receipt attachments and annual PDF reports are planned to make it easier to organize financial records for accountant review. The application is not accounting or tax advice.

### Offline-first design

A rider should be able to record maintenance or an expense without an internet connection or an account. The intended architecture keeps the primary data on the device using SQLite, with optional cloud synchronization and backups in a later phase.

Local persistence is not implemented yet: the current prototype uses in-memory state and development mock data, which reset when the application process restarts. This includes onboarding completion, selected currency and maintenance preferences, so setup must be repeated until SQLite persistence is implemented.

## Current development status

The project is a functional development prototype, not a production-ready application. The current interface is intended to validate workflows and data models. A dedicated, end-to-end UI/UX redesign is planned before release.

Implemented features:

- Home dashboard with bicycle overview, mileage, quick actions and mileage-based maintenance reminders.
- Single-bicycle Garage with editable bicycle information and mileage tracking.
- Component installation records, specifications and replacement history.
- Repair and maintenance recording with combined service history.
- Annual expense totals, year navigation and month-grouped transaction history.
- Manual expense creation, editing and deletion with confirmation.
- Reusable form controls, native date selection and optional sticky form footers.
- Four-step onboarding for currency and maintenance preferences, with validation and a final summary.
- Currency-aware expense entry and formatting, including currencies with zero or three decimal places.
- Development expense mock data initialized in the selected currency after onboarding.
- Dedicated startup entry route and centralized onboarding navigation guard with automatic route discovery.
- Shared maintenance interval editor used by onboarding and Settings.
- Application settings with editable maintenance intervals, warning threshold and restore defaults.
- About screen with application version and source code link.
- Searchable offline application and third-party license viewer with automated license collection.

Receipt controls and unfinished screens are placeholders. Android is the current testing platform; iOS support is intended but not yet verified.

## Technology stack

| Area | Technology |
| --- | --- |
| Mobile application | React Native, Expo SDK 58 |
| Language | TypeScript |
| Navigation | Expo Router |
| UI | React Native StyleSheet, Lucide React Native, react-native-svg |
| State management | React Context and reducers |
| License generation | Node.js filesystem APIs and npm lockfile |
| Date selection | React Native Community DateTimePicker |
| Development | Expo development client, Android emulator, scrcpy |
| Planned local database | SQLite with Drizzle |
| Planned backend | C++20, Crow, PostgreSQL, Docker |

## Getting started

Install Node.js, npm, a compatible JDK, Android SDK and Android emulator. The current Linux development environment uses Debian 13, Node.js 24, JDK 21 and Android API 36. Install scrcpy separately if using the optional headless emulator workflow below.

From the repository root:

```bash
npm ci
cp .env.example .env
```

Start an Android emulator or connect an Android device, then build and install the development client:

```bash
npx expo run:android
```

For subsequent sessions:

```bash
npx expo start --dev-client
```

Press `a` to open the application on the connected emulator or device. Rebuild the native development client when native dependencies change.

Run the TypeScript check with:

```bash
npx tsc --noEmit
```

### Generated license registry

The `postinstall` npm script generates `src/generated/licenses.json` from installed production dependencies, `package-lock.json` and the application LICENSE file. The generated registry is excluded from Git and bundled with the application for offline viewing.

To regenerate it manually, run:

```bash
npm run generate:licenses
```

Regenerate after dependency changes or if installation scripts were disabled (for example, `npm ci --ignore-scripts`). The registry must exist before TypeScript checks, starting Expo or building the application. Build environments must run license generation if they skip npm lifecycle scripts.

The generator reports missing license files and unknown license identifiers for review. It is an npm dependency inventory, not a complete distribution compliance audit. Native dependencies, bundled assets and additional notices must also be reviewed before release.

### Environment configuration

```dotenv
EXPO_PUBLIC_CURRENCY_CODE=USD
EXPO_PUBLIC_USE_MOCK_DATA=true
EXPO_PUBLIC_FRONT_BRAKES_REMINDER_KM=1500
EXPO_PUBLIC_REAR_BRAKES_REMINDER_KM=2000
EXPO_PUBLIC_FRONT_WHEEL_REMINDER_KM=4000
EXPO_PUBLIC_REAR_WHEEL_REMINDER_KM=2500
EXPO_PUBLIC_MOTOR_REMINDER_KM=10000
EXPO_PUBLIC_MAINTENANCE_WARNING_PERCENT=80
```

`EXPO_PUBLIC_CURRENCY_CODE` provides the initial currency selection for onboarding. Currency symbols, names and minor-unit precision are derived from the supported currency configuration; no separate symbol variable is needed. The selected currency is read-only after onboarding, and expense amounts are stored as integers in that currency’s minor units. No exchange-rate conversion or multi-currency accounting is implemented.

The mock-data flag controls expense seed data in development builds. Synthetic expenses are initialized after onboarding using the selected currency; the Garage still uses prototype data. Maintenance environment variables provide initial defaults for onboarding and the Restore defaults action. Maintenance preferences can be customized in Settings during the current session. Never put secrets in `EXPO_PUBLIC_` variables.

## Optional Linux development workflow

The project is developed using a headless Android emulator with hardware-accelerated graphics and scrcpy for the display. This setup improved responsiveness on the author's Debian/GNOME workstation compared with the standard emulator window. It is optional; Android Studio's normal emulator window is also supported.

### Android virtual device

Create an AVD using Android Studio's Device Manager or the Android command-line tools. The following is the development configuration used for this project:

| Setting | Value |
| --- | --- |
| AVD name | `Budget_Phone` |
| System image | Android API 36, Google APIs, x86_64 |
| Display | 720 × 1600, 280 dpi |
| CPU | 4 cores |
| RAM | 4096 MB |
| Storage | 32 GB |
| Graphics | Host GPU |

Adjust resources to your hardware. The aliases below assume the AVD name and emulator serial `emulator-5554`; change them if necessary.

### Bash environment

Add the following to `~/.bashrc` if you want to reproduce the custom development-directory layout. Change the paths to match your own installations. This example uses a portable directory under your home folder instead of the author's secondary SSD.

```bash
export DEV_HOME="$HOME/development"
export ANDROID_HOME="$DEV_HOME/android/sdk"
export ANDROID_SDK_ROOT="$ANDROID_HOME"
export ANDROID_AVD_HOME="$DEV_HOME/android/avd"
export GRADLE_USER_HOME="$DEV_HOME/gradle"
export npm_config_cache="$DEV_HOME/npm-cache"
export JAVA_HOME="/usr/lib/jvm/java-21-openjdk-amd64"
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$PATH"
export PATH="$ANDROID_HOME/platform-tools:$PATH"
export PATH="$ANDROID_HOME/emulator:$PATH"
export PATH="$JAVA_HOME/bin:$PATH"
export ADB="$ANDROID_HOME/platform-tools/adb"
export PATH="$DEV_HOME/tools/scrcpy:$PATH"
```

These variables point to installed tools; they do not install them. If you already have an Android SDK and AVDs, retain their existing paths. The project alias assumes the repository is located at `$DEV_HOME/projects/bike-maintenance-log`.

### Shell aliases

Add these aliases and the launch function to `~/.bashrc`:

```bash
alias android-start='QT_QPA_PLATFORM=xcb emulator -avd Budget_Phone -gpu host -feature -Vulkan -no-window -no-metrics &'

alias android-view='ADB="$ANDROID_HOME/platform-tools/adb" LC_ALL=C.UTF-8 scrcpy -s emulator-5554 --max-fps=30 --max-size=1280 --video-codec=h264 --video-bit-rate=4M --no-audio'

alias android-stop='adb -e emu kill'
alias android-devices='adb devices -l'

alias bike-dev='cd "$DEV_HOME/projects/bike-maintenance-log" && npx expo start --dev-client'

android-launch() {
    if ! adb -s emulator-5554 get-state >/dev/null 2>&1; then
        android-start
    fi

    echo "Waiting for Android to boot..."

    adb -s emulator-5554 wait-for-device

    until [ "$(adb -s emulator-5554 shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = "1" ]; do
        sleep 2
    done

    android-view
}
```

Reload the configuration:

```bash
source ~/.bashrc
```

The emulator flags and scrcpy settings are based on the development workstation configuration (scrcpy 5.0.1). Host GPU acceleration and the XCB platform setting may need adjustment on other systems. The stop alias assumes only one emulator is connected.

### Daily development

In terminal 1, launch the emulator and wait for the scrcpy window:

```bash
android-launch
```

In terminal 2, start Expo:

```bash
bike-dev
```

Press `a` in the Expo terminal. Use `android-devices` to inspect connected devices, `android-view` to reopen the display, and `android-stop` to shut down the emulator.

The `bike-dev` alias replaces the original `ebike-dev` shortcut to match the renamed project. If your checkout still uses the old directory name, update the alias accordingly.

## Project structure

```text
src/
  app/          Expo Router screens and startup entry route
    index.tsx   Startup destination selection
    onboarding.tsx  Four-step setup wizard
    (tabs)/     Main tabs, including home.tsx
  components/   Shared UI and feature components
  config/       Application configuration and license registry access
  constants/    Feature constants
  context/      Settings, Garage and expense state providers
  generated/    Generated license registry (not tracked in Git)
  hooks/        Shared hooks, including currency configuration
  mocks/        Development seed data
  navigation/   Root navigator and centralized onboarding guard
  theme/        Colors, spacing, typography and navigation theme
  types/        Domain models and helper functions
scripts/
  generate-licenses.mjs  Third-party license collection
```

## Development roadmap

### Core functionality

- [x] Bicycle management and mileage tracking
- [x] Component lifecycle and replacement history
- [x] Repair and maintenance recording
- [x] Annual expense history and manual expense management
- [x] Independent Garage and expense records
- [x] Mileage-based maintenance reminders and application settings
- [x] Offline application and third-party license viewer
- [x] First-launch onboarding for currency and maintenance preferences
- [x] Currency-specific expense parsing and formatting
- [x] Dedicated startup route and centralized onboarding navigation guard

### Local storage and reporting

- [ ] SQLite persistence and schema migrations
- [ ] Persist application preferences and onboarding completion
- [ ] Database hydration and native splash screen initialization
- [ ] Persist Garage and expense records
- [ ] Isolate development seed data from production storage
- [ ] Receipt and invoice photo attachments
- [ ] Persistent reminders and notifications
- [ ] Annual expense reports and PDF export
- [ ] Local backup, restore and data integrity checks

### Production readiness

- [ ] Dedicated full application UI/UX redesign
- [ ] Accessibility, keyboard and small-screen testing
- [ ] Android release testing and iOS validation
- [ ] Privacy, error handling and recovery review
- [ ] Third-party license and native dependency compliance review

### Optional cloud services

- [ ] Self-hosted C++20/Crow backend
- [ ] PostgreSQL and Docker deployment
- [ ] Authentication, secure backups and synchronization
- [ ] Offline conflict resolution

The application is intended to remain usable without a server. Transaction history, rather than a category breakdown chart, is the primary financial view.

## License

Bike Maintenance Log is a source-available educational and portfolio project. It is not licensed as open-source software under the Open Source Initiative definition. See [LICENSE](LICENSE) for permissions and restrictions. Third-party dependencies remain subject to their respective licenses. The application includes an offline license viewer under Settings → About → Licenses. See the generated license registry instructions above for development setup.