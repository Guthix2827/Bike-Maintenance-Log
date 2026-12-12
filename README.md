# Bike Maintenance Log

Bike Maintenance Log is an offline-first mobile application for tracking electric bicycle maintenance and expenses. It brings bicycle maintenance, component replacements, mileage and operating expenses together in one place.

The project is being developed as an educational and portfolio project, driven by a practical everyday need.

## Why this project exists

Bike Maintenance Log started as a personal project to keep track of bicycle maintenance, component replacements, mileage and expenses in a single application.

It also serves as a portfolio project for exploring mobile application development with React Native, Expo and TypeScript. The project provides an opportunity to work with offline-first architecture, local database persistence, cross-platform UI design, localization and native platform integration.

An additional objective is to gain practical experience building, packaging and distributing mobile applications for both Android and iOS, covering the development lifecycle from initial design to release.

## How the application works

### First-launch setup

A five-step onboarding wizard lets users select their language, introduces the application, and lets them select their expense currency, configure maintenance intervals and a warning threshold, and review their preferences. Currency is fixed after setup to avoid reinterpreting existing financial records, except when restoring a complete backup. Maintenance and language preferences remain editable in Settings. Language selection is independent of expense currency.

A previously exported backup with completed onboarding can also be restored directly from the welcome screen. No account or bicycle registration is required. Onboarding completion and preferences are persisted locally. A dedicated startup entry route and centralized navigation guard direct users to onboarding or Home as appropriate.

### Bicycle and component lifecycle

The Maintenance section manages one electric bicycle per installation, including identification, purchase information and total mileage. A new Garage displays an unconfigured bicycle and component slots. The default bicycle name is localized using the selected language and persisted when the bicycle is first created. The bicycle and its slots are persisted atomically on the first successful Garage mutation; expense-only users do not need to create a bicycle record.

The application tracks front and rear brakes, front and rear wheels, motor and battery. Installation dates and mileage can remain unknown until the rider supplies them. Battery voltage and capacity can also be recorded.

Replacing a component preserves snapshots of the previous and new components in replacement history. The distance traveled since installation is calculated from installation mileage and current bicycle mileage when both are known.

### Repairs and preventive maintenance

Users can record repairs and routine maintenance separately from replacements, including date, mileage, description, notes and whether the work was performed personally or professionally.

Mileage-based reminders use configurable intervals and a warning percentage for brakes, wheels and motor. They are derived from current mileage and component installation mileage; replacing a component starts a new lifecycle. Unknown installation mileage produces an unknown reminder status. Battery specifications and history are tracked separately from mileage reminders.

Reminders are estimates, not guarantees of safe riding. System notifications are intentionally deferred; users can review reminders in the application.

### Expenses and financial records

The Expenses section provides annual totals, year navigation, month-grouped transactions and individual expense details. Users can create, edit and delete expenses.

Garage and financial records are intentionally independent. Buying brake pads for \$80 and installing them personally should result in an expense of \$80, not two charges. If a shop subsequently charges \$40 for installation, the combined expense should be \$120. Service and replacement records do not automatically create financial transactions.

Amounts are stored as integer minor units in the selected currency, including currencies with zero or three decimal places. No exchange-rate conversion or multi-currency accounting is implemented. The application is not accounting or tax advice and does not replace original receipts.

### Annual PDF expense reports

The Reports section lets users select a reporting year from 2026 through the current year, review the annual expense total and transaction count, and save a printer-friendly A4 PDF. The document includes the reporting period, currency and complete transaction history grouped by month, with a repeating title and disclaimer on every page. Empty years cannot be exported. The PDF report template remains in English regardless of the application language to preserve compatibility with the existing PDF fonts and avoid additional dependencies. User-entered descriptions are retained.

Reports are generated entirely on the device using Expo Print and pdf-lib. On Android, Save PDF opens the Storage Access Framework directory picker before generation. Cancelling the picker creates no PDF. The application assigns a timestamped filename (`bike-maintenance-expenses-YYYY-MM-DD_HH-mm-ss.pdf`), writes the finished PDF directly to the selected directory and verifies its contents before confirming success. Android restricts selection of certain directories, including the internal storage root; users can select or create an allowed subfolder.

The final PDF is held in memory rather than retained in the application cache. Intermediate PDF cleanup is attempted after export, including failures, and incomplete destination files are removed where possible. Startup cleanup removes the legacy report cache directory. Unexpected termination during Expo Print generation may still leave an intermediate file; recovery for that case requires further work. There is no report history or direct sharing feature; saved documents can be shared using the device's file manager.

**Platform limitation:** PDF saving on iPhone (iOS) is not implemented yet. A separate iOS destination-saving implementation and validation are required before release.

Reports contain user-recorded expenses and do not replace original receipts, invoices or official tax documentation.

### Localization

The interface is available in English and Hebrew, with bundled translation resources, locale-specific fonts and direction-aware navigation, forms and dialogs. Language can be changed in Settings without changing the expense currency. Distance controls retain left-to-right progression in both layout directions. Native Android date picker language follows the system language. Date and distance formatting and shared field accessibility labels use the selected locale. PDF template translation is intentionally deferred; cross-platform behavior requires final verification.

### Offline-first storage

Application settings, bicycle records, components, service and replacement history, and expenses are persisted on the device using SQLite and Drizzle ORM. No account, backend or internet connection is required for core workflows.

Startup applies database migrations, initializes default settings and loads persisted records before rendering the main application. Database initialization failures display a retry screen rather than automatically deleting user data.

### Local backup and restore

Settings provides manual export and restoration of versioned JSON backups. Backups include application settings, bicycle details, components, replacement history, service records and expenses. Development seed markers, migration metadata, generated reports and caches are excluded.

The version 1 backup envelope identifies the format, format version, application version and creation timestamp. Distances and monetary amounts retain their integer storage units, and timestamps are serialized as ISO strings. Backup files are limited to 10 MiB.

On Android, export uses the Storage Access Framework directory picker and writes a timestamped file (`bike-maintenance-backup-YYYY-MM-DD_HH-mm-ss.json`) directly to the selected directory. Generated content is validated before saving and read back for integrity verification. Incomplete destination files are removed where possible.

Import uses the native document picker. The application validates the file structure, supported format version, field values and record relationships before displaying a preview. Restoration requires explicit confirmation and replaces existing application data in a single SQLite transaction. Application providers are then reloaded from persisted records. A failed transaction is designed to roll back without replacing existing data; failure-path testing remains outstanding.

Backups are not encrypted and may contain personal and financial information. Keep copies outside the application's private storage to protect against uninstallation, data clearing or device loss. There is no automatic backup, cloud synchronization or account requirement.

**Platform limitation:** Backup export is implemented on Android only. Import supports Android and iOS at source level; iOS runtime validation and export implementation remain release requirements.

## Current development status

The project is a functional development prototype. Core workflows and local persistence have been implemented; the approved application screen redesign has been implemented. Shared component accessibility improvements and design-token consistency refactoring have been implemented. Source-level RTL readiness, font scaling, reduced motion, screen-level accessibility review and final cleanup are complete. Local backup and restore implementation and source-level review are complete. English and Hebrew interface localization, language selection and LTR/RTL support have been implemented, including refinements to date and distance formatting, default bicycle naming and shared field accessibility labels. PDF template text remains in English. Unit testing and Android end-to-end workflow testing are complete. Cross-platform release preparation and remaining failure-path and accessibility verification are outstanding.

Implemented features:

- Home dashboard with mileage, quick actions and maintenance reminders.
- Single-bicycle Maintenance section, editable bicycle details and mileage tracking.
- Component installation records, battery specifications and replacement history.
- Repair and maintenance records with combined service history.
- Annual expense totals, year navigation and month-grouped history.
- Manual expense creation, editing and deletion with confirmation.
- Annual A4 PDF expense reports with Android directory selection, saved-file integrity verification and temporary-file cleanup.
- Five-step onboarding, language selection, currency-aware expense formatting and editable maintenance preferences.
- Reusable themed form controls, native date selection, shared dialogs and optional sticky form footers.
- Redesigned light interface with bundled fonts, semantic Phosphor icons and custom tab navigation.
- Mileage entry with distance selection and confirmation.
- English and Hebrew interface translations, persistent language selection and LTR/RTL layouts.
- Localized in-app privacy policy covering local storage, sharing, backup and restore, deletion and store-listed developer support.
- SQLite schema migrations, startup hydration and persistent application records.
- Transactional Garage and expense mutations with persisted snapshots returned to React Context.
- Separate development mock database and one-time persistent mock expense seeding after onboarding.
- Native splash screen integration and startup error recovery screen.
- Centralized onboarding navigation guard and automatic route discovery.
- Versioned local JSON backup export, validated import, preview and transactional restoration.
- First-launch backup restoration and application state rehydration after restore.
- About screen with application version and configurable source code link.
- Searchable offline application and third-party license viewer with automated license collection.

Android is the current development platform. Annual PDF saving has been demonstrated on the Android emulator. **Saving PDF reports on iPhone (iOS) is not implemented yet** and is deferred until cross-platform release preparation. Android backup export and restoration have been exercised during development. iOS backup export remains unimplemented; iOS import requires runtime validation. System notifications are deferred. Core Android workflows have passed individual Maestro runs and manual backup checks. Fully unattended suite execution and final release validation remain outstanding.

## UI/UX design

Phase 4 visual design, screen implementation, source-level accessibility review and cleanup are complete. Runtime verification remains planned for Phase 7. Approved interactive HTML screen prototypes and design system documentation are maintained in [docs/design/](docs/design/). See the [design README](docs/design/README.md) for the visual specifications and implementation guidelines.

The redesign covers the main tabs, bicycle and component management, service history, maintenance reminders, expense forms and details, reports, settings, onboarding, privacy policy, licenses and startup error recovery.

The approved design uses a light color palette, Plus Jakarta Sans typography, Noto Sans Hebrew for Hebrew text, Noto Sans for currency symbols, and Phosphor Regular icons. The HTML prototypes may load fonts and icons from external services; the mobile application bundles its fonts and icons locally to preserve offline operation.

The prototypes are design references, not production application screens. The mobile implementation uses shared design tokens, reusable UI components and a semantic icon registry. Existing persistence, validation and navigation behavior are preserved. The localized interface supports direction-aware layouts and icons, with English and Hebrew available through onboarding and Settings. Recent refinements include the Maintenance tab label and icon, pressable bicycle headers, report iconography, typography and spacing. Shared controls now include improved accessibility labels, states, validation feedback, modal focus handling and touch targets. Colors, shadows, recurring typography and spacing are centralized while specialized visual dimensions remain local. Source-level RTL readiness, font scaling, reduced motion and screen-level accessibility reviews are complete, with practical runtime verification planned for Phase 7. Distance sliders and maintenance distance indicators retain left-to-right progression in both layout directions. The privacy policy has been updated in both languages to reflect local backup and restore; final policy review and a public policy URL remain outstanding.

## Technology stack

| Area | Technology                                                          |
| --- |---------------------------------------------------------------------|
| Mobile application | React Native, Expo SDK 58                                           |
| Language | TypeScript                                                          |
| Navigation | Expo Router                                                         |
| UI | React Native StyleSheet, Phosphor React Native, react-native-svg    |
| Typography | Expo Font, locally bundled Plus Jakarta Sans, Noto Sans and locale-specific fonts |
| Localization | React Context, bundled typed translations, locale-aware typography and LTR/RTL layout direction |
| Code quality | TypeScript, ESLint, Prettier and Stylistic ESLint rules |
| State management | React Context and state hooks                                       |
| Local database | Expo SQLite, Drizzle ORM                                            |
| Schema migrations | Drizzle Kit                                                         |
| Identifiers | Expo Crypto UUIDs                                                   |
| Startup | Expo Splash Screen                                                  |
| License generation | Node.js filesystem APIs and npm lockfile                            |
| Date selection | React Native Community DateTimePicker                               |
| PDF generation and layout | Expo Print, pdf-lib                                                 |
| Android PDF and backup saving | Expo FileSystem, Storage Access Framework |
| Backup import | Expo DocumentPicker, Expo FileSystem |
| Testing | Vitest, Maestro (Android end-to-end testing) |
| Development | Expo development client, Android emulator, scrcpy                   |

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

Run the TypeScript and formatting/lint checks with:

```bash
npx tsc --noEmit --noUnusedLocals --noUnusedParameters
npm run format:check
```

Apply formatting and automatic lint fixes with `npm run format`. The project uses compact TypeScript and JSX formatting, four-space indentation and a 120-character print width.

### Testing

Run the unit tests with `npm test` or use `npm run test:watch` during development. Unit tests cover Garage domain logic, maintenance reminders, expenses, annual reports, backup validation, localization and settings.

Android end-to-end tests use Maestro against an installed standalone release build. The workflows cover onboarding, bicycle and component management, maintenance, expenses, reports, localization and backup recovery. Native file picker operations require manual interaction. See the [testing guide](.maestro/README.md) for setup, execution order, expected state and manual checks.

### Generated license registry

The `postinstall` npm script generates `src/generated/licenses.json` from installed production dependencies, `package-lock.json` and the application LICENSE file. The generated registry is excluded from Git and bundled with the application for offline viewing.

To regenerate it manually:

```bash
npm run generate:licenses
```

Regenerate after dependency changes or if installation scripts were disabled (for example, `npm ci --ignore-scripts`). The registry must exist before TypeScript checks, starting Expo or building the application. Build environments must run license generation if they skip npm lifecycle scripts.

The generator reports missing license files and unknown license identifiers for review. It is an npm dependency inventory, not a complete distribution compliance audit. Native dependencies, bundled assets and additional notices must also be reviewed before release.

At the Phase 4 cleanup checkpoint, license generation collected 558 dependencies, with 68 missing license files and zero unknown license identifiers. The npm security audit reported 10 moderate vulnerabilities involving css-what, esbuild and minimatch dependency chains. Forced audit fixes proposed incompatible downgrades and were not applied. Review missing license texts and security advisories again before release.

### Environment configuration

```dotenv
EXPO_PUBLIC_CURRENCY_CODE=USD
EXPO_PUBLIC_USE_MOCK_DATA=true
EXPO_PUBLIC_REPOSITORY_URL=https://github.com/Guthix2827/Bike-Maintenance-Log
EXPO_PUBLIC_FRONT_BRAKES_REMINDER_KM=1500
EXPO_PUBLIC_REAR_BRAKES_REMINDER_KM=2000
EXPO_PUBLIC_FRONT_WHEEL_REMINDER_KM=4000
EXPO_PUBLIC_REAR_WHEEL_REMINDER_KM=2500
EXPO_PUBLIC_MOTOR_REMINDER_KM=10000
EXPO_PUBLIC_MAINTENANCE_WARNING_PERCENT=90
```

`EXPO_PUBLIC_CURRENCY_CODE` provides the initial currency selection. Currency symbols, names and minor-unit precision are derived from the supported currency configuration. Maintenance variables provide initial defaults for onboarding and Restore defaults; customized preferences are persisted. The repository URL controls the source code link in About. Never put secrets in `EXPO_PUBLIC_` variables.

### Development mock data

Mock mode is enabled only when `__DEV__` is true and `EXPO_PUBLIC_USE_MOCK_DATA=true`.

| Mode | SQLite database |
| --- | --- |
| Normal | `bike-maintenance-log.db` |
| Development mock | `bike-maintenance-log.mock.db` |

Mock expenses are seeded once after onboarding using the selected currency, or at startup for an already-onboarded mock database without a seed marker. Existing expenses are preserved. The seed marker and inserted expenses are committed together; deleting all expenses does not trigger reseeding. Mock expenses use fixed sample dates. The mock Garage is initially a prototype snapshot and is persisted on its first successful mutation.

## Database architecture

SQLite is opened lazily with foreign keys enabled and WAL journaling. Repositories handle validation, database/domain conversions and transactions. React Context exposes hydrated state and delegates mutations to repositories.

| Table | Responsibility |
| --- | --- |
| `app_settings` | Singleton settings, language, currency, onboarding and reminder intervals |
| `bicycles` | Bicycle identification and total mileage |
| `components` | Current component installation records and specifications |
| `replacement_records` | Historical component snapshots and replacement events |
| `service_records` | Repair and maintenance history |
| `expenses` | Independent financial transactions |
| `development_seeds` | One-time development seed completion markers |

Distances are stored as integer meters, expense amounts as integer minor units, and database timestamps as epoch milliseconds. Calendar dates are stored as date strings. Versioned replacement snapshots retain domain component data in JSON. Reminders are derived rather than stored as independent records.

### Schema migrations

The initial pre-release baseline is `drizzle/0000_initial_schema.sql`, containing all seven tables. Subsequent schema changes, including persisted language preferences, use incremental migrations. Migrations are bundled with the application and applied automatically at startup.

After modifying the schema:

```bash
npm run db:generate -- --name=descriptive_change_name
npm run db:check
npx tsc --noEmit
```

Commit the complete `drizzle/` directory, including SQL migrations, snapshots, journal, migration registry and TypeScript declaration. Preserve existing migration history and generate incremental migrations for subsequent changes. Do not use `drizzle-kit push` for the application database. Runtime SQLite files and their WAL/SHM/journal sidecars must not be committed.

### Resetting development data

For a disposable Android development installation only:

```bash
adb shell pm clear com.anonymous.bikemaintenancelog
```

**Warning:** This deletes all application data, including normal and mock databases, settings and onboarding preferences. It is not a migration or recovery procedure for real user data.

## Optional Linux development workflow

The project is developed using a headless Android emulator with hardware-accelerated graphics and scrcpy for display. This improved responsiveness on the author's Debian/GNOME workstation. Android Studio's normal emulator window is also supported.

### Android virtual device

| Setting | Value |
| --- | --- |
| AVD name | `Budget_Phone` |
| System image | Android API 36, Google APIs, x86_64 |
| Display | 720 × 1600, 280 dpi |
| CPU | 4 cores |
| RAM | 4096 MB |
| Storage | 32 GB |
| Graphics | Host GPU |

Adjust resources to your hardware. The aliases assume the AVD name and emulator serial `emulator-5554`.

### Bash environment

Add the following to `~/.bashrc` if reproducing the custom development-directory layout. Adjust paths to match installed tools.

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

These variables point to installed tools; they do not install them. Retain existing SDK and AVD paths if applicable.

### Shell aliases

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

Reload with `source ~/.bashrc`. The flags are based on the development workstation configuration (scrcpy 5.0.1). Host GPU and XCB settings may need adjustment. The stop alias assumes only one emulator is connected.

### Daily development

In terminal 1:

```bash
android-launch
```

In terminal 2:

```bash
bike-dev
```

Press `a` in the Expo terminal. Use `android-devices` to inspect connected devices, `android-view` to reopen the display and `android-stop` to shut down the emulator. Adjust the project alias if your checkout uses the old `ebike-manager` directory name.

## Project structure

```text
src/
  app/           Expo Router screens and startup entry route
    index.tsx    Startup destination selection
    onboarding.tsx  Five-step setup wizard
    (tabs)/      Main application tabs
  backup/        Versioned backup types, repositories, validation and services
  components/    Shared UI and feature components
  config/        Application and development configuration
  constants/     Feature constants and defaults
  context/       Settings, Garage and expense state providers
  database/      SQLite client, initialization, conversions and seeding
    schema/      Drizzle table definitions
  generated/     Generated license registry (not tracked in Git)
  hooks/         Shared hooks
  mocks/         Development sample data
  localization/  Locale registry, translation resources, layout direction and localization context
  navigation/    Root navigator, onboarding guard and custom tab bar
  reports/       PDF report templates and export services
  repositories/  Settings, Garage and expense persistence
  theme/         Design tokens, fonts, icons, forms, shadows and navigation theme
  types/         Domain models and helper functions
  utils/         Shared utilities
scripts/
  generate-licenses.mjs
drizzle/        SQL migrations and migration metadata
tests/          Vitest unit tests and fixtures
.maestro/       Android end-to-end flows and testing guide
docs/
  design/       Approved HTML screen prototypes and design system documentation
```

## Development roadmap

| Status | Milestone |
| :---: | --- |
| | **Phase 1 — Core functionality** |
| DONE | Bicycle management and mileage tracking |
| DONE | Component lifecycle and replacement history |
| DONE | Repair and maintenance recording |
| DONE | Annual expense history and manual expense management |
| DONE | Independent Garage and expense records |
| DONE | Mileage-based reminders and application settings |
| DONE | Offline license viewer |
| DONE | First-launch onboarding and currency-specific formatting |
| DONE | Startup route and centralized onboarding guard |
| | &nbsp; |
| | **Phase 2 — Local persistence** |
| DONE | SQLite persistence and schema migrations |
| DONE | Persist application preferences and onboarding completion |
| DONE | Database hydration and native splash screen initialization |
| DONE | Persist Garage and expense records |
| DONE | Isolate development seed data from production storage |
| | &nbsp; |
| | **Phase 3 — Annual PDF expense reports** |
| DONE | Annual report model and year selection |
| DONE | Printer-friendly A4 PDF with monthly transaction history and repeating title and disclaimer |
| DONE | Android directory selection and direct PDF saving |
| DONE | Saved-file integrity verification and normal export cleanup implementation |
| | &nbsp; |
| | **Phase 4 — Production UI/UX redesign** |
| DONE | Full application screen design and approval |
| DONE | Design system, typography, iconography and accessibility approach |
| DONE | Document approved design references in `docs/design/` |
| DONE | Implement design tokens, bundled fonts and Phosphor icons |
| DONE | Redesign shared UI components, dialogs and loading, empty and error states |
| DONE | Implement navigation and approved screen designs |
| DONE | Add the mileage confirmation dialog and privacy policy screen |
| DONE | Establish English LTR and RTL layout foundation |
| DONE | Shared component accessibility improvements (labels, states, modal focus, validation feedback and touch targets) |
| DONE | Theme consistency review (colors, typography, spacing, dimensions and shadows) |
| DONE | RTL and localization readiness review |
| DONE | Font scaling and reduced motion review |
| DONE | Screen-level accessibility review |
| DONE | Remove obsolete components and styling; complete Phosphor migration |
| DONE | Configure ESLint, clean unused declarations and update Expo-compatible dependencies |
| DONE | Regenerate third-party license registry |
| | &nbsp; |
| | **Phase 5 — Backup and restore** |
| DONE | Versioned local JSON backup contract and explicit record mappings |
| DONE | Android backup export and saved-file integrity verification |
| DONE | Backup import, validation and preview |
| DONE | Transactional full-data restoration and application state reload |
| DONE | Settings and first-launch restoration integration |
| DONE | Backup source code review and cleanup |
| | &nbsp; |
| | **Phase 6 — Localization and LTR/RTL support** |
| DONE | Add language selection as the first onboarding step |
| DONE | Persist language preferences independently of expense currency |
| DONE | Extract English interface strings and provide translations using shared translation resources |
| DONE | Apply locale-aware typography, layout direction and formatting |
| DONE | Review LTR and RTL screens, navigation and dialogs |
| DONE | Refine translation coverage, default bicycle naming and localized field accessibility labels |
| | &nbsp; |
| | **Phase 7 — Testing and release preparation** |
| DONE | Code quality and dependency compatibility checks |
| DONE | Unit testing |
| DONE | Android end-to-end and manual functional testing |
| TODO | Finalize automated test execution |
| TODO | Implement iOS PDF saving and backup export |
| TODO | Cross-platform testing and accessibility verification |
| TODO | Privacy policy, security and license compliance review |
| TODO | Production packaging and release preparation |

Optional future cloud backup or synchronization may be explored separately. The application is intended to remain usable without a server. Transaction history, rather than a category breakdown chart, is the primary financial view.

## License

Bike Maintenance Log is a source-available educational and portfolio project. It is not licensed as open-source software under the Open Source Initiative definition. See [LICENSE](LICENSE) for permissions and restrictions. Third-party dependencies remain subject to their respective licenses. The application includes an offline license viewer under Settings → About → Licenses. See the generated license registry instructions above for development setup.