import { useLocalization as useUiLocalization, useLocalization } from '@/localization';
import { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ServiceProviderField } from '@/components/garage/ServiceProviderField';
import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppButton } from '@/components/ui/AppButton';
import { FormField } from '@/components/ui/FormField';
import { DateField } from '@/components/ui/DateField';
import { SelectField } from '@/components/ui/SelectField';
import { useGarage } from '@/context/GarageContext';
import {
    getTodayDate,
    isValidDate,
    type ServiceType,
    type ServiceComponentId,
    type InstallationMethod,
} from '@/types/garage';
import { typography, spacing } from '@/theme';

type FormServiceType = ServiceType | 'replacement';

export default function ServiceFormScreen() {
    const { t: localize } = useUiLocalization();
    const router = useRouter();
    const { locale } = useLocalization();
    const { id } = useLocalSearchParams<{ id?: string }>();
    const { garage, addService, isSaving } = useGarage();
    const totalKm = garage.bicycle.totalMileageKm;
    const [type, setType] = useState<FormServiceType>('repair');
    const [componentId, setComponentId] = useState<ServiceComponentId>(
        garage.components.find(component => component.id === id)?.id ?? 'general',
    );
    const [description, setDescription] = useState('');
    const [date, setDate] = useState(getTodayDate);
    const [km, setKm] = useState(String(totalKm));
    const [notes, setNotes] = useState('');
    const [method, setMethod] = useState<InstallationMethod>('self');
    const replacing = type === 'replacement';
    const componentOptions = [
        ...(!replacing ? [{ label: localize('components.general'), value: 'general' }] : []),
        ...garage.components.map(component => ({ label: localize(`components.${component.id}`), value: component.id })),
        ...(!replacing ? [{ label: localize('components.other'), value: 'other' }] : []),
    ];
    const changeType = (value: string) => {
        const nextType = value as FormServiceType;
        setType(nextType);

        if (nextType === 'replacement' && (componentId === 'general' || componentId === 'other')) {
            setComponentId(garage.components[0]?.id ?? 'general');
        }
    };
    const handleSave = async () => {
        if (isSaving) {
            return;
        }

        if (type === 'replacement') {
            const component = garage.components.find(item => item.id === componentId);

            if (!component) {
                Alert.alert(
                    localize('remaining.select_component'),
                    localize('remaining.choose_a_component_to_replace'),
                );
                return;
            }

            router.replace({ pathname: '/garage/component-form', params: { id: component.id, mode: 'replace' } });
            return;
        }

        if (description.trim() === '') {
            Alert.alert(
                localize('remaining.missing_description'),
                localize('remaining.describe_the_work_that_was_performed'),
            );
            return;
        }

        if (!isValidDate(date) || date > getTodayDate()) {
            Alert.alert(localize('remaining.invalid_date'), localize('remaining.select_a_valid_service_date'));
            return;
        }

        const serviceKm = Number(km.replace(',', '.'));

        if (km.trim() === '' || !Number.isFinite(serviceKm) || serviceKm < 0 || serviceKm > totalKm) {
            Alert.alert(
                localize('remaining.invalid_distance'),
                localize('remaining.service_km_must_be_between_zero_and_the_current_bicycle_total'),
            );
            return;
        }

        const saved = await addService({
            type,
            componentId,
            description: description.trim(),
            servicedAt: date,
            servicedAtKm: serviceKm,
            method,
            notes: notes.trim() || undefined,
        });

        if (!saved) {
            Alert.alert(localize('remaining.unable_to_save'), localize('remaining.please_check_the_service_details'));
            return;
        }

        router.back();
    };

    return (
        <Screen
            testID="service-form-screen"
            footer={
                <AppButton
                    testID="service-save"
                    title={
                        isSaving
                            ? localize('remaining.saving')
                            : replacing
                              ? localize('review.continue_to_replacement')
                              : localize('review.save_changes')
                    }
                    icon={replacing ? 'forward' : 'check'}
                    segmented
                    loading={isSaving}
                    disabled={isSaving}
                    onPress={handleSave}
                />
            }
        >
            <ScreenHeader title={localize('ui.record_service')} variant="secondary" onBack={() => router.back()} />
            {/* Service information */}
            <View style={styles.section}>
                <SectionHeader title={localize('ui.service_information')} />
                <Card style={styles.form}>
                    <SelectField
                        testID="service-type"
                        label={localize('ui.service_type')}
                        required
                        value={type}
                        onChange={changeType}
                        options={[
                            { label: localize('categories.repair'), value: 'repair' },
                            { label: localize('categories.maintenance'), value: 'maintenance' },
                            { label: localize('review.replacements'), value: 'replacement' },
                        ]}
                    />
                    <SelectField
                        testID="service-component"
                        label={localize('ui.component')}
                        required
                        value={componentId}
                        onChange={value => setComponentId(value as ServiceComponentId)}
                        options={componentOptions}
                    />
                    {!replacing && (
                        <>
                            <FormField
                                testID="service-description"
                                label={localize('ui.description')}
                                required
                                value={description}
                                onChangeText={setDescription}
                                placeholder={
                                    type === 'repair'
                                        ? localize('review.e_g_fixed_a_puncture')
                                        : localize('review.e_g_adjusted_brakes')
                                }
                            />
                            <DateField
                                testID="service-date"
                                label={localize('ui.service_date')}
                                required
                                value={date}
                                onChange={setDate}
                                minimumDate={new Date(2026, 0, 1)}
                                maximumDate={new Date()}
                            />
                            <FormField
                                testID="service-mileage"
                                label={localize('ui.total_km_at_service')}
                                required
                                value={km}
                                onChangeText={setKm}
                                keyboardType="decimal-pad"
                                suffix="km"
                                hint={localize('review.current_total_km', { distance: totalKm.toLocaleString(locale) })}
                            />
                        </>
                    )}
                </Card>
            </View>
            {!replacing && (
                <>
                    {/* Service provider */}
                    <View style={styles.section}>
                        <SectionHeader title={localize('ui.service_provider')} />
                        <Card>
                            <ServiceProviderField
                                testID="service-provider"
                                value={method}
                                onChange={setMethod}
                                disabled={isSaving}
                            />
                        </Card>
                    </View>
                    {/* Notes */}
                    <View style={styles.section}>
                        <SectionHeader title={localize('ui.notes')} />
                        <Card>
                            <FormField
                                testID="service-notes"
                                optional
                                value={notes}
                                onChangeText={setNotes}
                                multiline
                            />
                        </Card>
                    </View>
                </>
            )}
        </Screen>
    );
}

const styles = StyleSheet.create({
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
