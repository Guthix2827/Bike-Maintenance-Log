const METERS_PER_KILOMETER = 1000;

export function kmToMeters(km: number): number {
    if (!Number.isFinite(km) || km < 0) {
        throw new RangeError(
            'Distance must be a finite, non-negative number.',
        );
    }

    const meters = Math.round(
        km * METERS_PER_KILOMETER,
    );

    if (!Number.isSafeInteger(meters)) {
        throw new RangeError(
            'Distance exceeds the supported range.',
        );
    }

    return meters;
}

export function metersToKm(meters: number): number {
    if (
        !Number.isSafeInteger(meters) ||
        meters < 0
    ) {
        throw new RangeError(
            'Invalid stored distance.',
        );
    }

    return meters / METERS_PER_KILOMETER;
}

export function nullableKmToMeters(
    km: number | null,
): number | null {
    return km === null
        ? null
        : kmToMeters(km);
}

export function nullableMetersToKm(
    meters: number | null,
): number | null {
    return meters === null
        ? null
        : metersToKm(meters);
}

export function toNullableText(
    value: string | null | undefined,
): string | null {
    return value?.trim() || null;
}

export function toOptionalText(
    value: string | null,
): string | undefined {
    return value ?? undefined;
}

export function timestampToIso(
    timestamp: number,
): string {
    return new Date(timestamp).toISOString();
}

export function isoToTimestamp(
    value: string,
): number {
    const timestamp = Date.parse(value);

    if (!Number.isFinite(timestamp)) {
        throw new RangeError(
            'Invalid timestamp.',
        );
    }

    return timestamp;
}