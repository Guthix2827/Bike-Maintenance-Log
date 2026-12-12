import { View, StyleSheet } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { AppIcon } from '@/components/ui/AppIcon';
import { Card } from '@/components/ui/Card';
import { SelectField } from '@/components/ui/SelectField';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { CURRENCIES, CURRENCY_CODES, isValidCurrencyCode, type CurrencyCode } from '@/constants/currencies';
import { getCurrencyConfig } from '@/config/currency';
import { formatCurrencyAmount } from '@/types/expense';
import { typography, colors, spacing, radius } from '@/theme';
import { useLocalization } from '@/localization';

type CurrencyStepProps = { currency: CurrencyCode; onChange: (currency: CurrencyCode) => void };

const currencyOptions = CURRENCY_CODES.map(code => ({ value: code, label: `${code} — ${CURRENCIES[code]}` })).sort(
    (a, b) => a.label.localeCompare(b.label),
);

export function CurrencyStep({ currency, onChange }: CurrencyStepProps) {
    const { t, direction } = useLocalization();
    const config = getCurrencyConfig(currency);
    const exampleAmount = 10 ** (config.decimalPlaces + 1);
    const formattedAmount = formatCurrencyAmount(exampleAmount, currency);

    return (
        <>
            {/* Heading */}
            <View style={styles.heading}>
                <AppText variant="h1" accessibilityRole="header" color={colors.textStrong} style={styles.title}>
                    {t('onboarding.currency.title')}
                </AppText>
                <AppText color={colors.textSecondary} style={styles.description}>
                    {t('onboarding.currency.description')}
                </AppText>
            </View>
            {/* Currency preferences */}
            <View style={styles.section}>
                <Card>
                    <SelectField
                        testID="onboarding-currency"
                        required
                        leadingIcon="coins"
                        value={currency}
                        options={currencyOptions}
                        optionsDirection="ltr"
                        onChange={value => {
                            if (isValidCurrencyCode(value)) {
                                onChange(value);
                            }
                        }}
                    />
                </Card>
            </View>
            {/* Expense preview */}
            <View style={styles.section}>
                <SectionHeader title={t('ui.expense_preview')} />
                <Card
                    accessible
                    accessibilityLabel={`${t('onboarding.currency.exampleExpense')}: ${formattedAmount}, ${config.name}, ${currency}`}
                    style={styles.preview}
                >
                    <AppText color={colors.textSecondary} style={styles.previewLabel}>
                        {t('onboarding.currency.exampleExpense')}
                    </AppText>
                    <AppText variant="display" currency color={colors.primary} style={styles.amount}>
                        {formattedAmount}
                    </AppText>
                    <AppText color={colors.textSecondary} style={styles.previewLabel}>
                        {config.name} ({currency})
                    </AppText>
                </Card>
            </View>
            {/* Currency restriction notice */}
            <View style={[styles.notice, { direction }]}>
                <AppIcon name="lock" size={26} color={colors.warningText} />
                <View style={styles.noticeDetails}>
                    <AppText color={colors.warningTextStrong} style={styles.noticeTitle}>
                        {t('onboarding.currency.restrictionTitle')}
                    </AppText>
                    <AppText color={colors.warningTextStrong} style={styles.noticeDescription}>
                        {t('onboarding.currency.restrictionDescription')}
                        {'\n'}
                        {t('onboarding.currency.restrictionDescription2')}
                    </AppText>
                </View>
            </View>
        </>
    );
}
const styles = StyleSheet.create({
    heading: { gap: spacing.smPlus, paddingTop: spacing.xsPlus },
    title: { ...typography.onboardingTitle, letterSpacing: -0.7, includeFontPadding: false },
    description: {
        fontSize: typography.bodySmall.fontSize,
        lineHeight: typography.bodySmall.lineHeight,
        includeFontPadding: false,
    },
    section: { gap: spacing.md },
    preview: { alignItems: 'center', paddingVertical: 22, gap: spacing.sm },
    previewLabel: {
        fontSize: typography.captionCompact.fontSize,
        lineHeight: typography.captionCompact.lineHeight,
        textAlign: 'center',
        includeFontPadding: false,
    },
    amount: {
        fontSize: 36,
        lineHeight: 48,
        fontWeight: '700',
        fontVariant: ['tabular-nums'],
        textAlign: 'center',
        writingDirection: 'ltr',
        includeFontPadding: false,
    },
    notice: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: spacing.md,
        padding: spacing.mdPlus,
        backgroundColor: colors.warningMuted,
        borderWidth: 1,
        borderColor: colors.warningBorder,
        borderRadius: radius.md,
    },
    noticeDetails: { flex: 1, minWidth: 0, gap: spacing.xsPlus },
    noticeTitle: { fontSize: 13, lineHeight: 19, fontWeight: '600', includeFontPadding: false },
    noticeDescription: { fontSize: 12, lineHeight: 19, includeFontPadding: false },
});
