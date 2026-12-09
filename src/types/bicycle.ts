export type Bicycle = {
    id: string;
    name: string;

    brand?: string;
    model?: string;

    totalMileageKm: number;

    purchasedAt?: string;
    notes?: string;
};

export type BicycleUpdateInput = Pick<
    Bicycle,
    | 'name'
    | 'brand'
    | 'model'
    | 'purchasedAt'
    | 'notes'
>;

export type BicycleRegistrationInput =
    BicycleUpdateInput & {
    totalMileageKm: number;
};

export function getBicycleSubtitle(
    bicycle: Bicycle,
): string {
    return [
        bicycle.brand?.trim(),
        bicycle.model?.trim(),
    ]
        .filter(Boolean)
        .join(' · ');
}