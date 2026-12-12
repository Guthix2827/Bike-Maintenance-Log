import { describe, expect, it } from 'vitest';
import { validateBackup } from '@/backup/validation/validateBackup';
import { BackupValidationError, type BackupValidationErrorCode } from '@/backup/validation/backupValidationError';
import type { BackupFileV1 } from '@/backup/types/backup';
import { createBackupFixture, createReplacementBackupFixture, createServiceBackupFixture } from '../fixtures/backup';

function validate(backup: unknown): BackupFileV1 {
    return validateBackup(JSON.stringify(backup));
}

function expectInvalid(backup: unknown, code: BackupValidationErrorCode, path?: string): void {
    expect(() => validate(backup)).toThrow(BackupValidationError);
    expect(() => validate(backup)).toThrow(expect.objectContaining({ code, ...(path === undefined ? {} : { path }) }));
}

describe('Backup envelope validation', () => {
    it('accepts a valid backup', () => {
        const backup = createBackupFixture();

        expect(validate(backup)).toEqual(backup);
    });

    it.each(['', '{', 'not json', '{"format":'])('rejects malformed JSON: %s', content => {
        expect(() => validateBackup(content)).toThrow(BackupValidationError);
        expect(() => validateBackup(content)).toThrow(expect.objectContaining({ code: 'invalid-json' }));
    });

    it.each([null, [], 123, 'backup'])('rejects an invalid root object: %s', value => {
        expectInvalid(value, 'invalid-structure', 'backup');
    });

    it('rejects an incorrect backup format', () => {
        expectInvalid({ ...createBackupFixture(), format: 'unknown' }, 'invalid-format', 'format');
    });

    it.each([0, -1, 1.5, '1', null])('rejects invalid format version: %s', formatVersion => {
        expectInvalid({ ...createBackupFixture(), formatVersion }, 'invalid-value', 'formatVersion');
    });

    it('rejects unsupported backup versions', () => {
        expectInvalid({ ...createBackupFixture(), formatVersion: 2 }, 'unsupported-version', 'formatVersion');
    });

    it('rejects an empty application version', () => {
        expectInvalid({ ...createBackupFixture(), appVersion: '' }, 'invalid-value', 'appVersion');
    });

    it('rejects an invalid creation timestamp', () => {
        expectInvalid({ ...createBackupFixture(), createdAt: 'invalid' }, 'invalid-value', 'createdAt');
    });

    it('rejects missing backup data', () => {
        expectInvalid({ ...createBackupFixture(), data: undefined }, 'invalid-structure', 'data');
    });

    it.each(['components', 'replacementRecords', 'serviceRecords', 'expenses'] as const)(
        'rejects a missing %s array',
        field => {
            const backup = createBackupFixture();

            expectInvalid(
                { ...backup, data: { ...backup.data, [field]: undefined } },
                'invalid-structure',
                `data.${field}`,
            );
        },
    );
});

describe('Backup settings validation', () => {
    it('rejects unsupported currencies', () => {
        const backup = createBackupFixture();

        expectInvalid(
            { ...backup, data: { ...backup.data, settings: { ...backup.data.settings, currency: 'INVALID' } } },
            'invalid-value',
            'data.settings.currency',
        );
    });

    it.each([0, -1, 100, 101])('rejects invalid warning percentage: %s', warningPercent => {
        const backup = createBackupFixture();

        backup.data.settings.warningPercent = warningPercent;
        expectInvalid(backup, 'invalid-value', 'data.settings.warningPercent');
    });

    it.each([0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1])('rejects invalid reminder interval: %s', interval => {
        const backup = createBackupFixture();

        backup.data.settings.reminderIntervalsM['front-brakes'] = interval;
        expectInvalid(backup, 'invalid-value', 'data.settings.reminderIntervalsM.front-brakes');
    });

    it('rejects expenses before onboarding is completed', () => {
        const backup = createBackupFixture();

        backup.data.settings.onboardingCompleted = false;
        expectInvalid(backup, 'invalid-relationship', 'data.expenses');
    });
});

describe('Backup bicycle validation', () => {
    it('accepts zero bicycle mileage', () => {
        const backup = createBackupFixture();

        backup.data.bicycle!.totalMileageM = 0;
        expect(validate(backup).data.bicycle?.totalMileageM).toBe(0);
    });

    it.each([-1, 1.5, Number.MAX_SAFE_INTEGER + 1])('rejects invalid bicycle mileage: %s', mileage => {
        const backup = createBackupFixture();

        backup.data.bicycle!.totalMileageM = mileage;
        expectInvalid(backup, 'invalid-value', 'data.bicycle.totalMileageM');
    });

    it('rejects an empty bicycle name', () => {
        const backup = createBackupFixture();

        backup.data.bicycle!.name = ' ';
        expectInvalid(backup, 'invalid-value', 'data.bicycle.name');
    });

    it('rejects a future purchase date', () => {
        const backup = createBackupFixture();

        backup.data.bicycle!.purchasedAt = '9999-12-31';
        expectInvalid(backup, 'invalid-value', 'data.bicycle.purchasedAt');
    });

    it('accepts expenses without a bicycle', () => {
        const backup = createBackupFixture();

        backup.data.bicycle = null;
        backup.data.components = [];
        expect(validate(backup)).toEqual(backup);
    });

    it('rejects components without a bicycle', () => {
        const backup = createBackupFixture();

        backup.data.bicycle = null;
        expectInvalid(backup, 'invalid-relationship', 'data.components');
    });
});

describe('Backup component validation', () => {
    it('accepts all six required component slots', () => {
        expect(validate(createBackupFixture()).data.components).toHaveLength(6);
    });

    it('accepts an unconfigured component', () => {
        const backup = createBackupFixture();

        backup.data.components[0].installedAt = null;
        backup.data.components[0].installedAtM = null;
        expect(validate(backup)).toEqual(backup);
    });

    it('rejects a missing component slot', () => {
        const backup = createBackupFixture();

        backup.data.components.pop();
        expectInvalid(backup, 'invalid-relationship', 'data.components');
    });

    it('rejects duplicate component identifiers', () => {
        const backup = createBackupFixture();

        backup.data.components[1].id = backup.data.components[0].id;
        expectInvalid(backup, 'invalid-relationship', 'data.components[1].id');
    });

    it('rejects duplicate component types', () => {
        const backup = createBackupFixture();

        backup.data.components[1].componentType = backup.data.components[0].componentType;
        expectInvalid(backup, 'invalid-relationship', 'data.components[1].componentType');
    });

    it('rejects a component referencing an unknown bicycle', () => {
        const backup = createBackupFixture();

        backup.data.components[0].bicycleId = 'unknown';
        expectInvalid(backup, 'invalid-relationship', 'data.components[0].bicycleId');
    });

    it('rejects installation mileage exceeding bicycle mileage', () => {
        const backup = createBackupFixture();

        backup.data.components[0].installedAtM = 1000001;
        expectInvalid(backup, 'invalid-relationship', 'data.components[0].installedAtM');
    });

    it('rejects negative installation mileage', () => {
        const backup = createBackupFixture();

        backup.data.components[0].installedAtM = -1;
        expectInvalid(backup, 'invalid-value', 'data.components[0].installedAtM');
    });

    it('rejects future installation dates', () => {
        const backup = createBackupFixture();

        backup.data.components[0].installedAt = '9999-12-31';
        expectInvalid(backup, 'invalid-value', 'data.components[0].installedAt');
    });

    it('rejects battery specifications on non-battery components', () => {
        const backup = createBackupFixture();

        backup.data.components[0].voltage = 48;
        expectInvalid(backup, 'invalid-value', 'data.components[0]');
    });

    it('rejects invalid battery voltage', () => {
        const backup = createBackupFixture();

        backup.data.components[5].voltage = 0;
        expectInvalid(backup, 'invalid-value', 'data.components[5].voltage');
    });

    it('rejects invalid battery capacity', () => {
        const backup = createBackupFixture();

        backup.data.components[5].capacityAh = -20;
        expectInvalid(backup, 'invalid-value', 'data.components[5].capacityAh');
    });
});

describe('Backup expense validation', () => {
    it('preserves monetary amounts in minor units', () => {
        expect(validate(createBackupFixture()).data.expenses[0].amountMinor).toBe(12550);
    });

    it.each([0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1])('rejects invalid expense amount: %s', amountMinor => {
        const backup = createBackupFixture();

        backup.data.expenses[0].amountMinor = amountMinor;
        expectInvalid(backup, 'invalid-value', 'data.expenses[0].amountMinor');
    });

    it('rejects an empty expense description', () => {
        const backup = createBackupFixture();

        backup.data.expenses[0].description = '';
        expectInvalid(backup, 'invalid-value', 'data.expenses[0].description');
    });

    it('rejects a currency inconsistent with application settings', () => {
        const backup = createBackupFixture();

        backup.data.expenses[0].currency = 'USD';
        expectInvalid(backup, 'invalid-relationship', 'data.expenses[0].currency');
    });

    it('rejects duplicate expense identifiers', () => {
        const backup = createBackupFixture();

        backup.data.expenses.push({ ...backup.data.expenses[0] });
        expectInvalid(backup, 'invalid-relationship', 'data.expenses[1].id');
    });

    it('rejects invalid expense dates', () => {
        const backup = createBackupFixture();

        backup.data.expenses[0].date = '2026-02-30';
        expectInvalid(backup, 'invalid-value', 'data.expenses[0].date');
    });

    it('rejects future expense dates', () => {
        const backup = createBackupFixture();

        backup.data.expenses[0].date = '9999-12-31';
        expectInvalid(backup, 'invalid-relationship', 'data.expenses[0].date');
    });
});

describe('Backup replacement record validation', () => {
    it('accepts a valid replacement record', () => {
        const backup = createReplacementBackupFixture();

        expect(validate(backup)).toEqual(backup);
    });

    it('rejects duplicate replacement identifiers', () => {
        const backup = createReplacementBackupFixture();

        backup.data.replacementRecords.push({ ...backup.data.replacementRecords[0] });
        expectInvalid(backup, 'invalid-relationship', 'data.replacementRecords[1].id');
    });

    it('rejects a replacement referencing an unknown component', () => {
        const backup = createReplacementBackupFixture();

        backup.data.replacementRecords[0].componentId = 'unknown';
        expectInvalid(backup, 'invalid-relationship', 'data.replacementRecords[0].componentId');
    });

    it('rejects replacement records without a bicycle', () => {
        const backup = createReplacementBackupFixture();

        backup.data.bicycle = null;
        backup.data.components = [];
        expectInvalid(backup, 'invalid-relationship', 'data.replacementRecords');
    });

    it('rejects unsupported component snapshot versions', () => {
        const backup = createReplacementBackupFixture();

        backup.data.replacementRecords[0].previousComponent.version = 2 as 1;
        expectInvalid(backup, 'unsupported-version', 'data.replacementRecords[0].previousComponent.version');
    });

    it('rejects snapshots referring to different component types', () => {
        const backup = createReplacementBackupFixture();

        backup.data.replacementRecords[0].newComponent.component.id = 'rear-brakes';
        expectInvalid(backup, 'invalid-relationship', 'data.replacementRecords[0]');
    });

    it('rejects snapshots inconsistent with the referenced component', () => {
        const backup = createReplacementBackupFixture();
        const record = backup.data.replacementRecords[0];

        record.previousComponent.component.id = 'rear-brakes';
        record.newComponent.component.id = 'rear-brakes';
        expectInvalid(backup, 'invalid-relationship', 'data.replacementRecords[0].previousComponent.component.id');
    });

    it('rejects inconsistent replacement and installation dates', () => {
        const backup = createReplacementBackupFixture();

        backup.data.replacementRecords[0].newComponent.component.installedAt = '2026-01-15';
        expectInvalid(backup, 'invalid-relationship', 'data.replacementRecords[0].newComponent.component.installedAt');
    });

    it('rejects inconsistent replacement and installation mileage', () => {
        const backup = createReplacementBackupFixture();

        backup.data.replacementRecords[0].newComponent.component.installedAtM = 500000;
        expectInvalid(backup, 'invalid-relationship', 'data.replacementRecords[0].newComponent.component.installedAtM');
    });

    it('rejects replacement dates preceding the previous installation', () => {
        const backup = createReplacementBackupFixture();

        backup.data.replacementRecords[0].previousComponent.component.installedAt = '2026-03-01';
        expectInvalid(backup, 'invalid-relationship', 'data.replacementRecords[0].replacedAt');
    });

    it('rejects replacement mileage exceeding bicycle mileage', () => {
        const backup = createReplacementBackupFixture();
        const record = backup.data.replacementRecords[0];

        record.replacedAtM = 1000001;
        record.newComponent.component.installedAtM = 1000001;
        expectInvalid(backup, 'invalid-relationship', 'data.replacementRecords[0].replacedAtM');
    });

    it('rejects previous installation mileage exceeding replacement mileage', () => {
        const backup = createReplacementBackupFixture();

        backup.data.replacementRecords[0].previousComponent.component.installedAtM = 800000;
        expectInvalid(
            backup,
            'invalid-relationship',
            'data.replacementRecords[0].previousComponent.component.installedAtM',
        );
    });

    it.each([-1, 1.5, Number.MAX_SAFE_INTEGER + 1])('rejects invalid replacement mileage: %s', replacedAtM => {
        const backup = createReplacementBackupFixture();

        backup.data.replacementRecords[0].replacedAtM = replacedAtM;
        expectInvalid(backup, 'invalid-value', 'data.replacementRecords[0].replacedAtM');
    });

    it('rejects invalid installation methods', () => {
        const backup = createReplacementBackupFixture();

        backup.data.replacementRecords[0].method = 'invalid' as 'self';
        expectInvalid(backup, 'invalid-value', 'data.replacementRecords[0].method');
    });

    it('accepts unknown previous installation details', () => {
        const backup = createReplacementBackupFixture();
        const previous = backup.data.replacementRecords[0].previousComponent.component;

        previous.installedAt = null;
        previous.installedAtM = null;
        expect(validate(backup)).toEqual(backup);
    });
});
describe('Backup service record validation', () => {
    it('accepts a valid maintenance record', () => {
        const backup = createServiceBackupFixture();

        expect(validate(backup)).toEqual(backup);
    });

    it('accepts a repair record', () => {
        const backup = createServiceBackupFixture();

        backup.data.serviceRecords[0].type = 'repair';
        expect(validate(backup)).toEqual(backup);
    });

    it.each(['general', 'other'] as const)('accepts service component type: %s', componentType => {
        const backup = createServiceBackupFixture();

        backup.data.serviceRecords[0].componentType = componentType;
        expect(validate(backup)).toEqual(backup);
    });

    it('accepts professional service', () => {
        const backup = createServiceBackupFixture();

        backup.data.serviceRecords[0].method = 'professional';
        expect(validate(backup)).toEqual(backup);
    });

    it('rejects duplicate service identifiers', () => {
        const backup = createServiceBackupFixture();

        backup.data.serviceRecords.push({ ...backup.data.serviceRecords[0] });
        expectInvalid(backup, 'invalid-relationship', 'data.serviceRecords[1].id');
    });

    it('rejects service records without a bicycle', () => {
        const backup = createServiceBackupFixture();

        backup.data.bicycle = null;
        backup.data.components = [];
        expectInvalid(backup, 'invalid-relationship', 'data.serviceRecords');
    });

    it('rejects service records referencing an unknown bicycle', () => {
        const backup = createServiceBackupFixture();

        backup.data.serviceRecords[0].bicycleId = 'unknown';
        expectInvalid(backup, 'invalid-relationship', 'data.serviceRecords[0].bicycleId');
    });

    it('rejects unsupported service types', () => {
        const backup = createServiceBackupFixture();

        backup.data.serviceRecords[0].type = 'invalid' as 'repair';
        expectInvalid(backup, 'invalid-value', 'data.serviceRecords[0].type');
    });

    it('rejects unsupported component types', () => {
        const backup = createServiceBackupFixture();

        backup.data.serviceRecords[0].componentType = 'invalid' as 'general';
        expectInvalid(backup, 'invalid-value', 'data.serviceRecords[0].componentType');
    });

    it.each(['', '   '])('rejects empty service descriptions', description => {
        const backup = createServiceBackupFixture();

        backup.data.serviceRecords[0].description = description;
        expectInvalid(backup, 'invalid-value', 'data.serviceRecords[0].description');
    });

    it.each([0, 1000000])('accepts valid service mileage: %s', servicedAtM => {
        const backup = createServiceBackupFixture();

        backup.data.serviceRecords[0].servicedAtM = servicedAtM;
        expect(validate(backup)).toEqual(backup);
    });

    it.each([-1, 1.5, Number.MAX_SAFE_INTEGER + 1])('rejects invalid service mileage: %s', servicedAtM => {
        const backup = createServiceBackupFixture();

        backup.data.serviceRecords[0].servicedAtM = servicedAtM;
        expectInvalid(backup, 'invalid-value', 'data.serviceRecords[0].servicedAtM');
    });

    it('rejects service mileage exceeding bicycle mileage', () => {
        const backup = createServiceBackupFixture();

        backup.data.serviceRecords[0].servicedAtM = 1000001;
        expectInvalid(backup, 'invalid-relationship', 'data.serviceRecords[0].servicedAtM');
    });

    it('rejects invalid service dates', () => {
        const backup = createServiceBackupFixture();

        backup.data.serviceRecords[0].servicedAt = '2026-02-30';
        expectInvalid(backup, 'invalid-value', 'data.serviceRecords[0].servicedAt');
    });

    it('rejects future service dates', () => {
        const backup = createServiceBackupFixture();

        backup.data.serviceRecords[0].servicedAt = '9999-12-31';
        expectInvalid(backup, 'invalid-value', 'data.serviceRecords[0].servicedAt');
    });

    it('rejects unsupported service methods', () => {
        const backup = createServiceBackupFixture();

        backup.data.serviceRecords[0].method = 'invalid' as 'self';
        expectInvalid(backup, 'invalid-value', 'data.serviceRecords[0].method');
    });

    it('rejects invalid record timestamps', () => {
        const backup = createServiceBackupFixture();

        backup.data.serviceRecords[0].updatedAt = 'invalid';
        expectInvalid(backup, 'invalid-value', 'data.serviceRecords[0].updatedAt');
    });
});
