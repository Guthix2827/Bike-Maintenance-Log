# Testing

Bike Maintenance Log uses Vitest for unit tests and Maestro for Android end-to-end tests. Native file picker interactions are verified manually alongside Maestro flows.

## Unit tests

From the repository root:

```bash
npm ci
npm test
npm run test:watch
```

The watch command is optional. Unit tests live in `tests/unit/`, with shared fixtures in `tests/fixtures/`. They cover Garage logic, maintenance reminders, expenses, annual reports, backup validation, localization and settings.

## Android end-to-end setup

Install Maestro using the [official installation guide](https://docs.maestro.dev/getting-started/installing-maestro), and ensure Android SDK platform tools and an emulator or test device are available.

Use a disposable test installation. The onboarding flow clears application data; subsequent flows depend on the records created by earlier flows. Do not run these tests against real user data.

From the repository root, configure `.env` with mock data disabled, a front brake interval of 1500 km and a warning threshold of 90%. Build and install the standalone release application:

```bash
adb devices
maestro --version
npx expo run:android --variant release
```

The application ID is `com.anonymous.bikemaintenancelog`. A standalone release build avoids the Expo development client launcher and does not require Metro. Rebuild after application source or bundled environment changes; editing YAML alone does not require a rebuild.

## Execution order

Run the flows individually from the repository root using `maestro test .maestro/flows/<filename>.yaml`. Start with onboarding for a clean state and follow the order below. Do not rerun partially completed data-mutating flows without restoring the expected starting state.

| Flow | Coverage |
| --- | --- |
| `01-Launch` | Application startup |
| `02-Onboarding` | English, GBP, maintenance settings and persisted setup |
| `03-bicycle.yaml` | Bicycle details, distance confirmation and persistence |
| `04-components.yaml` | Component setup, replacement and history |
| `05a-service.yaml` | Service records and history |
| `05b-reminders.yaml` | Normal, due-soon and due reminder states; reset after replacement |
| `06-expenses.yaml` | Create, edit, cancel deletion, delete and persistence |
| `07-reports.yaml` | Annual report totals and PDF export initiation |
| `08-localization.yaml` | Language switching, RTL/LTR labels and persistence |
| `09a-backup-export.yaml` | Open backup export picker |
| `09b-backup-modify.yaml` | Modify mileage and expenses after export |
| `09c-backup-import.yaml` | Open backup import picker |
| `09d-backup-verify.yaml` | Verify restored mileage, expenses and currency |

Use the actual filenames in `flows/` if they differ from the table. The report and backup picker flows require manual completion before continuing. The suite is stateful and has passed individual runs; deterministic unattended execution is not yet configured or verified. A separate comprehensive persistence flow is intentionally omitted because persistence is covered by individual workflows and backup recovery.

### Running the flows from the terminal

Run each command separately and check its result before proceeding. The launch smoke test may be run before onboarding; onboarding resets the test installation.

```bash
maestro test .maestro/flows/01-launch.yaml
maestro test .maestro/flows/02-onboarding.yaml
maestro test .maestro/flows/03-bicycle.yaml
maestro test .maestro/flows/04-components.yaml
maestro test .maestro/flows/05a-service.yaml
maestro test .maestro/flows/05b-reminders.yaml
maestro test .maestro/flows/06-expenses.yaml
maestro test .maestro/flows/07-reports.yaml
```

Complete the native PDF directory selection and verification described below before running:

```bash
maestro test .maestro/flows/08-localization.yaml
```

Continue with the backup commands in the backup section, completing each manual picker interaction before the next command. Do not paste the entire sequence into a shell as an unattended batch. Check `ls .maestro/flows` if a filename differs in your checkout.

If a flow fails, inspect the failed step and the current application state. A failed assertion does not roll back earlier actions. For a partially completed mutating flow, restore its starting state or restart from onboarding and repeat the preceding flows. For selector debugging, use `maestro studio`.

## Manual functional testing without Maestro

Use a disposable Android installation with the same release build and configuration described above. To start from scratch, clear application data using the command in First-launch import below. This is destructive. Perform the following checks in order, or use them to investigate individual failures. The manual values below reproduce the baseline needed by the backup tests.

### Launch and onboarding

1. Launch the application and verify that the welcome/setup screens appear on a clean installation.
2. Select English, proceed through the introduction, choose GBP and configure maintenance intervals: front brakes 1500 km, rear brakes 2000 km, front wheel 4000 km, rear wheel 2500 km, motor 10000 km; warning threshold 90%.
3. Review and complete setup. Verify Home opens. Close and relaunch the application; onboarding should not repeat.

### Bicycle and mileage

1. Open Maintenance and edit the bicycle: name `A Bicycle Name`, brand `Bicycle Brand`, model `A Bicycle Model`. Save and verify the details.
2. Return to Home. Verify initial mileage is zero. Open Add distance, enter 256.5 km, cancel the confirmation and verify the value was not committed.
3. Confirm the distance addition and verify total mileage is 256.5 km. Restart and verify the same mileage and bicycle details.

### Components and service history

1. Open Front brakes in Maintenance. Set up the component using `Component Brand` and `Component Model`. Use installation mileage 0 km for initial setup, and a valid installation date. Verify the saved details and that initial setup does not create a replacement record.
2. Replace the component at the current mileage (256.5 km), using `Component Brand 2` and `Component Model 2`. Choose professional installation. Verify the replacement history and the new component details.
3. Record a maintenance service for Front brakes with description `Test maintenance` and professional service provider. Verify the entry appears in service history with Repair shop as provider.

### Maintenance reminders

1. Open the front brake reminder and verify Below threshold after replacement.
2. Add 1350 km through Home and confirm. Verify Due soon (90% of the 1500 km interval).
3. Add another 250 km and confirm. Verify Inspection recommended and total bicycle mileage of 1,856.5 km.
4. Replace Front brakes again at the current mileage using `Component Brand 3` and `Component Model 3`. Verify the reminder resets to Below threshold. Restart and check that the reset and history persist.

### Expenses

1. Open Expenses and log `Test expense A`, amount 125.50 GBP, category Parts, dated today. Verify the expense details.
2. Edit the amount to 150.75 and save. Verify the updated amount.
3. Add `Test expense B` for 50.00 GBP, category Parts, dated today. Verify the annual total is 200.75 GBP.
4. Open expense B, initiate deletion and cancel. Verify it still exists. Delete it again and confirm. Verify the annual total is 150.75 GBP and only expense A remains.
5. Restart and verify the remaining expense and total.

### Localization

1. Open Settings → Language and select Hebrew. Verify the interface and tab navigation switch to RTL, and that the currency remains GBP.
2. Open Expenses and verify the amount and user-entered description remain unchanged. Restart and verify the selected language persists.
3. Return to Settings and select English. Verify LTR layout, English labels and unchanged financial data. Restart again and verify English persists.

## Manual PDF export

Run the report flow (or open Expenses Report manually, select the current year, verify the annual total of GBP 150.75 and tap the report generation button):

```bash
maestro test .maestro/flows/07-reports.yaml
```

1. Select a writable directory in the native picker and confirm selection. The application generates a timestamped filename.
2. Verify the success message, then open the saved PDF using the device file manager.
3. Verify the reporting year, currency, annual total, transaction description, monthly grouping and English template text. For a multipage report, check the repeating title and disclaimer.
4. Return to the application, start another export and cancel the directory picker. Verify no additional PDF is created and export remains available.

## Backup and restore

### Export, modify and restore (Maestro with manual picker steps)

Run each command separately:

```bash
maestro test .maestro/flows/09a-backup-export.yaml
```

Select Downloads (or another writable directory). Confirm successful export and retain the generated timestamped JSON file. It may be renamed to `test-backup.json` for convenience using the device file manager.

```bash
maestro test .maestro/flows/09b-backup-modify.yaml
maestro test .maestro/flows/09c-backup-import.yaml
```

Select the original backup, inspect the preview, tap Restore backup and confirm restoration. Wait for the application to reload before running:

```bash
maestro test .maestro/flows/09d-backup-verify.yaml
```

### Fully manual alternative

1. Open Settings → Backup and restore → Export backup. Select Downloads, confirm success and retain the original JSON file.
2. Return to Home, add 100 km and confirm. In Expenses, add `Temporary expense` for 100.00 GBP, category Parts, dated today. Verify the modified values in the table below.
3. Open Settings → Backup and restore → Select backup file. Choose the original exported file and review its preview. Tap Restore backup and confirm.
4. After the application reloads, verify the restored mileage and annual total, absence of Temporary expense, presence of Test expense A, and original bicycle details, component/service history, currency and maintenance settings. Restart and verify the restored data persists.

Run either the Maestro-assisted sequence or the fully manual alternative, not both without resetting the baseline.

| Record | Before export | After modification | After restore |
| --- | --- | --- | --- |
| Mileage | 1,856.5 km | 1,956.5 km | 1,856.5 km |
| Annual expenses | GBP 150.75 | GBP 250.75 | GBP 150.75 |
| Temporary expense | Absent | Present | Absent |

These values assume the preceding flows completed with their original test inputs.

### Invalid backup

```bash
printf '%s\n' '{"invalid": true}' > /tmp/invalid-backup.json
adb push /tmp/invalid-backup.json /sdcard/Download/
```

Select the invalid file through Settings → Backup and restore. Verify that an error appears, no preview opens and existing records remain unchanged.

### Restore cancellation

Select the valid backup, open the restore confirmation and cancel. Return to the application and verify existing data remains intact.

### First-launch import

Ensure the valid backup is saved outside application-private storage before running the following destructive command on the test installation:

```bash
adb shell pm clear com.anonymous.bikemaintenancelog
```

Launch the application and import the backup from the welcome screen. Verify that onboarding is bypassed and bicycle details, mileage, component and service history, expenses, currency and maintenance settings are restored. Language remains a local preference rather than a restored backup field.

## Remaining verification

- Deterministic unattended execution of automated flows.
- Transaction rollback under an induced database restoration failure.
- PDF failure and unexpected termination cleanup.
- iOS runtime testing and platform-specific export implementation.
- Final accessibility, small-screen and release packaging checks.

See the [project README](../README.md) for architecture, development setup and the release roadmap.