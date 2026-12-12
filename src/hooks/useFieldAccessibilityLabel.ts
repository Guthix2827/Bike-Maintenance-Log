import { useLocalization } from '@/localization';

type FieldAccessibilityOptions = { required?: boolean; optional?: boolean; unit?: string };

export function useFieldAccessibilityLabel(
    label: string | undefined,
    { required = false, optional = false, unit }: FieldAccessibilityOptions = {},
): string {
    const { t } = useLocalization();
    const parts = [label];

    if (unit) {
        parts.push(unit);
    }

    if (required) {
        parts.push(t('ui.required'));
    } else if (optional) {
        parts.push(t('ui.optional'));
    }

    return parts.filter(Boolean).join(', ');
}
