import { useLocalization as useUiLocalization, useLocalization } from '@/localization';
import { useState } from 'react';
import { DateField } from '@/components/ui/DateField';
import { View, StyleSheet, Alert } from 'react-native';
import { SelectField } from '@/components/ui/SelectField';
import { BATTERY_VOLTAGES, BATTERY_CAPACITIES } from '@/constants/battery';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AppIcon } from '@/components/ui/AppIcon';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { AppButton } from '@/components/ui/AppButton';
import { FormField } from '@/components/ui/FormField';
import type { IconName } from '@/components/ui/iconRegistry';
import { ServiceProviderField } from '@/components/garage/ServiceProviderField';
import { useGarage } from '@/context/GarageContext';
import { getTodayDate, isValidDate, type BikeComponent, type InstallationMethod } from '@/types/garage';
import { typography, colors, spacing, radius } from '@/theme';

const componentIcons: Record<BikeComponent['id'], IconName> = {
    'front-brakes': 'brake',
    'rear-brakes': 'brake',
    'front-wheel': 'wheel',
    'rear-wheel': 'wheel',
    motor: 'motor',
    battery: 'battery',
};

export default function ComponentFormScreen() {
    const { t: localize } = useUiLocalization();
    const router = useRouter();
    const { id, mode } = useLocalSearchParams<{ id: string; mode: string }>();
    const { garage } = useGarage();
    const component = garage.components.find(item => item.id === id);

    if (!component) {
        return (
            <Screen>
                <AppText variant="h1" accessibilityRole="header">
                    {localize('ui.component_not_found')}
                </AppText>
                <AppButton title={localize('ui.go_back')} onPress={() => router.back()} />
            </Screen>
        );
    }

    return (
        <ComponentForm
            key={`${component.id}-${mode}`}
            component={component}
            replacing={mode === 'replace'}
            initial={mode === 'initial'}
        />
    );
}

type ComponentFormProps = { component: BikeComponent; replacing: boolean; initial: boolean };

function ComponentForm({ component, replacing, initial }: ComponentFormProps) {
    const { t: localize } = useUiLocalization();
    const router = useRouter();
    const { locale, direction } = useLocalization();
    const { garage, updateComponent, replaceComponent, isSaving } = useGarage();
    const totalKm = garage.bicycle.totalMileageKm;
    const [date, setDate] = useState(replacing ? getTodayDate() : (component.installedAt ?? ''));
    const [km, setKm] = useState(
        replacing ? String(totalKm) : initial ? '0' : (component.installedAtKm?.toString() ?? ''),
    );
    const [brand, setBrand] = useState(replacing ? '' : (component.brand ?? ''));
    const [model, setModel] = useState(replacing ? '' : (component.model ?? ''));
    const [voltage, setVoltage] = useState(replacing ? '' : (component.voltage?.toString() ?? ''));
    const [capacity, setCapacity] = useState(replacing ? '' : (component.capacityAh?.toString() ?? ''));
    const [notes, setNotes] = useState(replacing ? '' : (component.notes ?? ''));
    const [method, setMethod] = useState<InstallationMethod>('self');
    const parseNumber = (value: string) => Number(value.replace(',', '.'));
    const optionalNumber = (value: string) => (value.trim() === '' ? undefined : parseNumber(value));
    const validPositiveNumber = (value: string) =>
        value.trim() === '' || (Number.isFinite(parseNumber(value)) && parseNumber(value) > 0);
    const latestReplacement = garage.replacementHistory
        .filter(record => record.componentId === component.id)
        .sort((a, b) => b.replacedAt.localeCompare(a.replacedAt))[0];
    const minimumInstallationDate = replacing
        ? component.installedAt
        : latestReplacement?.previousComponent.installedAt;
    const handleSave = async () => {
        if (isSaving) {
            return;
        }

        const installationDate = date.trim();
        const installationKm = parseNumber(km);

        if (
            (replacing || installationDate !== '') &&
            (!isValidDate(installationDate) || installationDate > getTodayDate())
        ) {
            Alert.alert(
                localize('remaining.invalid_date'),
                localize('remaining.enter_a_valid_installation_date_in_yyyy_mm_dd_format'),
            );
            return;
        }

        if (minimumInstallationDate && installationDate && installationDate < minimumInstallationDate) {
            Alert.alert('Invalid date', 'Installation date cannot precede the previous component installation.');
            return;
        }

        if (
            (replacing || km.trim() !== '') &&
            (km.trim() === '' || !Number.isFinite(installationKm) || installationKm < 0 || installationKm > totalKm)
        ) {
            Alert.alert(
                localize('remaining.invalid_distance'),
                localize('remaining.installation_km_must_be_between_zero_and_the_current_bicycle_total'),
            );
            return;
        }

        if (
            replacing &&
            ((component.installedAt !== null && installationDate < component.installedAt) ||
                (component.installedAtKm !== null && installationKm < component.installedAtKm))
        ) {
            Alert.alert(
                localize('remaining.invalid_replacement'),
                localize('remaining.the_replacement_cannot_precede_the_current_component_installation'),
            );
            return;
        }

        if (!validPositiveNumber(voltage) || !validPositiveNumber(capacity)) {
            Alert.alert(
                localize('remaining.invalid_specification'),
                localize('remaining.specifications_must_be_positive_numbers'),
            );
            return;
        }

        const updatedComponent: BikeComponent = {
            id: component.id,
            name: component.name,
            installedAt: installationDate || null,
            installedAtKm: km.trim() === '' ? null : installationKm,
            brand: brand.trim() || undefined,
            model: model.trim() || undefined,
            notes: notes.trim() || undefined,
            voltage: component.id === 'battery' ? optionalNumber(voltage) : undefined,
            capacityAh: component.id === 'battery' ? optionalNumber(capacity) : undefined,
        };
        const saved = replacing
            ? await replaceComponent({
                  component: updatedComponent,
                  replacedAt: installationDate,
                  replacedAtKm: installationKm,
                  method,
                  notes: notes.trim() || undefined,
              })
            : await updateComponent(updatedComponent);

        if (!saved) {
            Alert.alert(
                localize('remaining.unable_to_save'),
                replacing
                    ? localize('review.the_replacement_could_not_be_saved')
                    : localize('review.the_component_could_not_be_updated'),
            );
            return;
        }

        router.back();
    };

    return (
        <Screen
            testID="component-form-screen"
            footer={
                <AppButton
                    testID="component-save"
                    title={isSaving ? localize('remaining.saving') : localize('review.save_changes')}
                    icon="check"
                    segmented
                    loading={isSaving}
                    disabled={isSaving}
                    onPress={handleSave}
                />
            }
        >
            <ScreenHeader
                title={localize(
                    replacing ? 'review.record_replacement' : initial ? 'ui.setup_component' : 'review.edit_component',
                )}
                variant="secondary"
                onBack={() => {
                    if (!isSaving) {
                        router.back();
                    }
                }}
            />
            {/* Component overview */}
            <Card style={[styles.overview, { direction }]}>
                <View style={styles.componentIcon}>
                    <AppIcon name={componentIcons[component.id]} size="xxl" color={colors.primary} />
                </View>
                <View style={styles.overviewDetails}>
                    <AppText style={styles.componentName}>{localize(`components.${component.id}`)}</AppText>
                    <AppText color={colors.textSecondary} style={styles.componentCaption}>
                        {replacing ? localize('review.component_to_replace') : localize('review.component_details')}
                    </AppText>
                </View>
            </Card>
            {/* Installation */}
            <View style={styles.section}>
                <SectionHeader title={localize('ui.installation')} />
                <Card style={styles.form}>
                    <DateField
                        testID="component-date"
                        label={localize('ui.installation_date')}
                        required={replacing}
                        optional={!replacing}
                        value={date}
                        onChange={setDate}
                        maximumDate={new Date()}
                        minimumDate={
                            minimumInstallationDate ? new Date(`${minimumInstallationDate}T00:00:00`) : undefined
                        }
                        clearable={!replacing}
                        hint={
                            replacing
                                ? localize('review.date_the_new_component_was_installed')
                                : localize('review.leave_empty_if_unknown')
                        }
                    />
                    <FormField
                        testID="component-mileage"
                        editable={!isSaving}
                        label={localize('ui.total_km_at_installation')}
                        required={replacing}
                        optional={!replacing}
                        value={km}
                        onChangeText={setKm}
                        keyboardType="decimal-pad"
                        placeholder="0"
                        suffix="km"
                        hint={localize('review.current_total_km', { distance: totalKm.toLocaleString(locale) })}
                    />
                </Card>
            </View>
            {/* Specifications */}
            <View style={styles.section}>
                <SectionHeader title={localize('ui.specifications')} />
                <Card style={styles.form}>
                    <FormField
                        testID="component-brand"
                        editable={!isSaving}
                        label={localize('ui.brand')}
                        optional
                        value={brand}
                        onChangeText={setBrand}
                    />
                    <FormField
                        testID="component-model"
                        editable={!isSaving}
                        label={localize('ui.model')}
                        optional
                        value={model}
                        onChangeText={setModel}
                    />
                    {component.id === 'battery' && (
                        <>
                            <SelectField
                                testID="component-voltage"
                                label={localize('ui.voltage')}
                                optional
                                value={voltage}
                                onChange={setVoltage}
                                placeholder={localize('ui.not_specified')}
                                options={[
                                    { label: localize('review.not_specified'), value: '' },
                                    ...BATTERY_VOLTAGES.map(value => ({ label: `${value} V`, value: String(value) })),
                                ]}
                            />
                            <SelectField
                                testID="component-capacity"
                                label={localize('ui.battery_capacity')}
                                optional
                                value={capacity}
                                onChange={setCapacity}
                                placeholder={localize('ui.not_specified')}
                                options={[
                                    { label: localize('review.not_specified'), value: '' },
                                    ...BATTERY_CAPACITIES.map(value => ({
                                        label: `${value} Ah`,
                                        value: String(value),
                                    })),
                                ]}
                            />
                        </>
                    )}
                </Card>
            </View>
            {/* Replacement details */}
            {replacing && (
                <View style={styles.section}>
                    <SectionHeader title={localize('ui.replacement_details')} />
                    <Card>
                        <ServiceProviderField
                            testID="component-provider"
                            label={localize('ui.installed_by')}
                            selfLabel={localize('review.self_installed')}
                            value={method}
                            onChange={setMethod}
                            disabled={isSaving}
                        />
                    </Card>
                </View>
            )}
            {/* Notes */}
            <View style={styles.section}>
                <SectionHeader title={localize('ui.notes')} />
                <Card>
                    <FormField
                        testID="component-notes"
                        editable={!isSaving}
                        optional
                        value={notes}
                        onChangeText={setNotes}
                        multiline
                    />
                </Card>
            </View>
            {/* Replacement information */}
            {replacing && (
                <View style={[styles.notice, { direction }]}>
                    <AppIcon name="info" size={24} color={colors.textSecondary} />
                    <AppText color={colors.textSecondary} style={styles.noticeText}>
                        {localize(
                            'review.the_previous_component_will_be_saved_in_your_replacement_history_your_bicycle_s_total_km_will_n',
                        )}
                    </AppText>
                </View>
            )}
        </Screen>
    );
}

const styles = StyleSheet.create({
    overview: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    componentIcon: {
        width: 60,
        height: 60,
        flexShrink: 0,
        backgroundColor: colors.primaryMuted,
        borderRadius: radius.md,
        alignItems: 'center',
        justifyContent: 'center',
    },
    overviewDetails: { flex: 1, minWidth: 0, gap: spacing.xsPlus },
    componentName: { ...typography.cardTitle, includeFontPadding: false },
    componentCaption: { fontSize: 12, lineHeight: 16, includeFontPadding: false },
    section: { gap: spacing.md },
    form: { gap: spacing.lg },
    notice: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.smPlus, paddingHorizontal: spacing.xxs },
    noticeText: {
        flex: 1,
        fontSize: typography.captionCompact.fontSize,
        lineHeight: typography.captionCompact.lineHeight,
        includeFontPadding: false,
    },
});
