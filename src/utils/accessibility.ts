type FieldAccessibilityOptions = {
    required?: boolean;
    optional?: boolean;
    unit?: string;
};

export function getFieldAccessibilityLabel(
    label: string,
    {
        required = false,
        optional = false,
        unit,
    }: FieldAccessibilityOptions = {},
): string {
    const parts = [label];

    if (unit) {
        parts.push(unit);
    }

    if (required) {
        parts.push('required');
    } else if (optional) {
        parts.push('optional');
    }

    return parts.filter(Boolean).join(', ');
}