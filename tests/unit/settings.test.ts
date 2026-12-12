import { describe, expect, it } from 'vitest';
import {
    getDefaultMaintenanceSettings,
    getDefaultSettings,
    isValidMaintenanceSettings,
    isValidOnboardingInput,
    type MaintenanceSettings,
} from '@/types/settings';
import { maintenanceConfig, type MaintenanceComponentId } from '@/config/maintenance';
import { defaultCurrencyCode, getCurrencyConfig } from '@/config/currency';
import { CURRENCIES, CURRENCY_CODES, isValidCurrencyCode, type CurrencyCode } from '@/constants/currencies';
import { defaultLocale } from '@/localization/locales';

function createMaintenanceSettings(): MaintenanceSettings {
    return {
        reminderIntervals: {
            'front-brakes': 1500,
            'rear-brakes': 2000,
            'front-wheel': 4000,
            'rear-wheel': 2500,
            motor: 10000,
        },
        warningPercent: 80,
    };
}

const componentIds = Object.keys(maintenanceConfig.reminderIntervals) as MaintenanceComponentId[];
describe('getDefaultMaintenanceSettings', () => {
    it('uses the configured maintenance intervals', () => {
        expect(getDefaultMaintenanceSettings().reminderIntervals).toEqual(maintenanceConfig.reminderIntervals);
    });
    it('uses the configured warning percentage', () => {
        expect(getDefaultMaintenanceSettings().warningPercent).toBe(maintenanceConfig.warningPercent);
    });
    it('returns valid maintenance settings', () => {
        expect(isValidMaintenanceSettings(getDefaultMaintenanceSettings())).toBe(true);
    });
    it('contains exactly five maintenance intervals', () => {
        expect(Object.keys(getDefaultMaintenanceSettings().reminderIntervals).sort()).toEqual([
            'front-brakes',
            'front-wheel',
            'motor',
            'rear-brakes',
            'rear-wheel',
        ]);
    });
    it('returns independent settings objects', () => {
        const first = getDefaultMaintenanceSettings();
        const second = getDefaultMaintenanceSettings();
        expect(first).not.toBe(second);
        expect(first.reminderIntervals).not.toBe(second.reminderIntervals);
    });
    it('does not mutate the default configuration', () => {
        const settings = getDefaultMaintenanceSettings();
        const originalInterval = maintenanceConfig.reminderIntervals['front-brakes'];
        settings.reminderIntervals['front-brakes'] = originalInterval + 500;
        expect(maintenanceConfig.reminderIntervals['front-brakes']).toBe(originalInterval);
    });
});
describe('getDefaultSettings', () => {
    it('uses the default locale', () => {
        expect(getDefaultSettings().locale).toBe(defaultLocale);
    });
    it('uses the configured default currency', () => {
        expect(getDefaultSettings().currency).toBe(defaultCurrencyCode);
    });
    it('starts with incomplete onboarding', () => {
        expect(getDefaultSettings().onboardingCompleted).toBe(false);
    });
    it('contains valid maintenance settings', () => {
        expect(isValidMaintenanceSettings(getDefaultSettings().maintenance)).toBe(true);
    });
    it('returns independent application settings', () => {
        const first = getDefaultSettings();
        const second = getDefaultSettings();
        first.onboardingCompleted = true;
        first.maintenance.warningPercent = 50;
        expect(second.onboardingCompleted).toBe(false);
        expect(second.maintenance.warningPercent).toBe(maintenanceConfig.warningPercent);
    });
});
describe('isValidMaintenanceSettings', () => {
    it('accepts valid maintenance settings', () => {
        expect(isValidMaintenanceSettings(createMaintenanceSettings())).toBe(true);
    });
    it.each(componentIds)('accepts a custom interval for %s', componentId => {
        const settings = createMaintenanceSettings();
        settings.reminderIntervals[componentId] = 500;
        expect(isValidMaintenanceSettings(settings)).toBe(true);
    });
    it.each([0, -1, NaN, Infinity, -Infinity])('rejects invalid maintenance interval: %s', interval => {
        for (const componentId of componentIds) {
            const settings = createMaintenanceSettings();
            settings.reminderIntervals[componentId] = interval;
            expect(isValidMaintenanceSettings(settings), `Invalid interval accepted: ${componentId}`).toBe(false);
        }
    });
    it.each(componentIds)('rejects a missing interval for %s', componentId => {
        const settings = createMaintenanceSettings();
        const intervals: Partial<MaintenanceSettings['reminderIntervals']> = settings.reminderIntervals;
        delete intervals[componentId];
        expect(isValidMaintenanceSettings(settings)).toBe(false);
    });
    it.each([0.1, 1, 50, 80, 99, 99.99])('accepts warning percentage: %s', warningPercent => {
        expect(isValidMaintenanceSettings({ ...createMaintenanceSettings(), warningPercent })).toBe(true);
    });
    it.each([0, -1, 100, 101, NaN, Infinity, -Infinity])('rejects warning percentage: %s', warningPercent => {
        expect(isValidMaintenanceSettings({ ...createMaintenanceSettings(), warningPercent })).toBe(false);
    });
    it('accepts fractional maintenance intervals', () => {
        const settings = createMaintenanceSettings();
        settings.reminderIntervals['front-brakes'] = 1500.5;
        expect(isValidMaintenanceSettings(settings)).toBe(true);
    });
});
describe('isValidOnboardingInput', () => {
    it('accepts valid onboarding input', () => {
        expect(isValidOnboardingInput({ currency: 'ILS', maintenance: createMaintenanceSettings() })).toBe(true);
    });
    it('rejects an unsupported currency', () => {
        expect(
            isValidOnboardingInput({ currency: 'INVALID' as CurrencyCode, maintenance: createMaintenanceSettings() }),
        ).toBe(false);
    });
    it('rejects invalid maintenance intervals', () => {
        const maintenance = createMaintenanceSettings();
        maintenance.reminderIntervals.motor = 0;
        expect(isValidOnboardingInput({ currency: 'ILS', maintenance })).toBe(false);
    });
    it('rejects an invalid warning percentage', () => {
        const maintenance = createMaintenanceSettings();
        maintenance.warningPercent = 100;
        expect(isValidOnboardingInput({ currency: 'ILS', maintenance })).toBe(false);
    });
    it.each(CURRENCY_CODES)('accepts onboarding with currency: %s', currency => {
        expect(isValidOnboardingInput({ currency, maintenance: createMaintenanceSettings() })).toBe(true);
    });
});
describe('isValidCurrencyCode', () => {
    it.each(CURRENCY_CODES)('recognizes supported currency: %s', currency => {
        expect(isValidCurrencyCode(currency)).toBe(true);
    });
    it.each(['', 'usd', ' USD ', 'INVALID', 'constructor', '__proto__', null, undefined, 123, {}])(
        'rejects unsupported currency: %s',
        value => {
            expect(isValidCurrencyCode(value)).toBe(false);
        },
    );
    it('provides a valid default currency', () => {
        expect(isValidCurrencyCode(defaultCurrencyCode)).toBe(true);
    });
    it('contains no duplicate currency codes', () => {
        expect(new Set(CURRENCY_CODES).size).toBe(CURRENCY_CODES.length);
    });
});
describe('getCurrencyConfig', () => {
    it.each(CURRENCY_CODES)('provides valid configuration for %s', currency => {
        const config = getCurrencyConfig(currency);
        expect(config.code).toBe(currency);
        expect(config.name).toBe(CURRENCIES[currency]);
        expect(config.symbol.trim()).not.toBe('');
        expect(config.locale).toBe('en-US');
        expect(Number.isInteger(config.decimalPlaces)).toBe(true);
        expect(config.decimalPlaces).toBeGreaterThanOrEqual(0);
    });
    it.each(['JPY', 'KRW', 'VND', 'CLP'] as const)('uses zero decimal places for %s', currency => {
        expect(getCurrencyConfig(currency).decimalPlaces).toBe(0);
    });
    it.each(['USD', 'EUR', 'ILS', 'GBP'] as const)('uses two decimal places for %s', currency => {
        expect(getCurrencyConfig(currency).decimalPlaces).toBe(2);
    });
    it.each(['JOD', 'KWD', 'BHD', 'OMR'] as const)('uses three decimal places for %s', currency => {
        expect(getCurrencyConfig(currency).decimalPlaces).toBe(3);
    });
});
