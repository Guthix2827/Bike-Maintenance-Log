import {
    View,
    StyleSheet,
} from 'react-native';

import { Info } from 'lucide-react-native';

import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { SelectField } from '@/components/ui/SelectField';

import {
    CURRENCIES,
    CURRENCY_CODES,
    isValidCurrencyCode,
    type CurrencyCode,
} from '@/constants/currencies';

import {
    getCurrencyConfig,
} from '@/config/currency';

import { formatMoney } from '@/types/expense';

import {
    colors,
    spacing,
} from '@/theme';

type CurrencyStepProps = {
    currency: CurrencyCode;

    onChange: (
        currency: CurrencyCode,
    ) => void;
};

const currencyOptions = CURRENCY_CODES
    .map((code) => ({
        value: code,
        label: `${code} — ${CURRENCIES[code]}`,
    }))
    .sort((a, b) =>
        a.label.localeCompare(b.label),
    );

export function CurrencyStep({
                                 currency,
                                 onChange,
                             }: CurrencyStepProps) {
    const config = getCurrencyConfig(currency);

    const exampleAmount =
        150 * 10 ** config.decimalPlaces;

    return (
        <>
            <View style={styles.heading}>
                <AppText variant="h1">
                    Choose your currency
                </AppText>

                <AppText color={colors.textSecondary}>
                    Select the currency you use for
                    bicycle expenses.
                </AppText>
            </View>

            <SelectField
                label="Currency"
                value={currency}
                options={currencyOptions}
                onChange={(value) => {
                    if (isValidCurrencyCode(value)) {
                        onChange(value);
                    }
                }}
            />

            <Card style={styles.preview}>
                <AppText color={colors.textSecondary}>
                    Example expense
                </AppText>

                <AppText
                    variant="display"
                    color={colors.primary}
                    style={styles.center}
                >
                    {formatMoney(
                        exampleAmount,
                        currency,
                    )}
                </AppText>

                <AppText
                    variant="caption"
                    color={colors.textSecondary}
                >
                    {config.name}
                </AppText>
            </Card>

            <Card style={styles.notice}>
                <Info
                    size={20}
                    color={colors.textSecondary}
                />

                <AppText
                    color={colors.textSecondary}
                    style={styles.flex}
                >
                    Your currency cannot be changed
                    after setup. Choose the currency
                    you normally use for your expenses.
                </AppText>
            </Card>
        </>
    );
}

const styles = StyleSheet.create({
    heading: {
        gap: spacing.sm,
    },

    preview: {
        alignItems: 'center',
        gap: spacing.sm,
        paddingVertical: spacing.xl,
    },

    center: {
        textAlign: 'center',
    },

    notice: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: spacing.md,
    },

    flex: {
        flex: 1,
    },
});