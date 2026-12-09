import generatedLicenses from '@/generated/licenses.json';

import type {
    LicenseRegistry,
} from '@/types/license';

export const licenseRegistry: LicenseRegistry =
    generatedLicenses;

export function getLicenseById(id: string) {
    if (id === licenseRegistry.application.id) {
        return licenseRegistry.application;
    }

    return licenseRegistry.dependencies.find(
        (dependency) => dependency.id === id,
    );
}