import { useState } from 'react';

import {
    View,
    StyleSheet,
    Alert,
} from 'react-native';

import {
    useLocalSearchParams,
    useRouter,
} from 'expo-router';

import { AppIcon } from '@/components/ui/AppIcon';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SectionHeader } from '@/components/ui/SectionHeader';

import {
    ServiceProviderField,
} from '@/components/garage/ServiceProviderField';

import { useLocalization } from '@/localization';

import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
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

import { typography, colors, spacing } from '@/theme';

type FormServiceType =
    | ServiceType
    | 'replacement';

export default function ServiceFormScreen() {
    const router = useRouter();
    const { locale, direction } = useLocalization();

    const { id } = useLocalSearchParams<{
        id?: string;
    }>();

    const { garage, addService, isSaving } = useGarage();

    const totalKm = garage.bicycle.totalMileageKm;

    const [type, setType] =
        useState<FormServiceType>('repair');

    const [componentId, setComponentId] =
        useState<ServiceComponentId>(
            garage.components.find(
                (component) => component.id === id,
            )?.id ?? 'general',
        );

    const [description, setDescription] = useState('');
    const [date, setDate] = useState(getTodayDate);
    const [km, setKm] = useState(String(totalKm));
    const [notes, setNotes] = useState('');

    const [method, setMethod] =
        useState<InstallationMethod>('self');

    const replacing = type === 'replacement';

    const componentOptions = [
        ...(!replacing
            ? [
                {
                    label: 'General / Entire bicycle',
                    value: 'general',
                },
            ]
            : []),

        ...garage.components.map((component) => ({
            label: component.name,
            value: component.id,
        })),

        ...(!replacing
            ? [
                {
                    label: 'Other',
                    value: 'other',
                },
            ]
            : []),
    ];

    const changeType = (value: string) => {
        const nextType = value as FormServiceType;

        setType(nextType);

        if (
            nextType === 'replacement' &&
            (
                componentId === 'general' ||
                componentId === 'other'
            )
        ) {
            setComponentId(
                garage.components[0]?.id ?? 'general',
            );
        }
    };

    const handleSave = async () => {
        if (isSaving) {
            return;
        }

        if (type === 'replacement') {
            const component = garage.components.find(
                (item) => item.id === componentId,
            );

            if (!component) {
                Alert.alert(
                    'Select component',
                    'Choose a component to replace.',
                );

                return;
            }

            router.replace({
                pathname: '/garage/component-form',
                params: {
                    id: component.id,
                    mode: 'replace',
                },
            });

            return;
        }

        if (description.trim() === '') {
            Alert.alert(
                'Missing description',
                'Describe the work that was performed.',
            );

            return;
        }

        if (
            !isValidDate(date) ||
            date > getTodayDate()
        ) {
            Alert.alert(
                'Invalid date',
                'Select a valid service date.',
            );

            return;
        }

        const serviceKm = Number(
            km.replace(',', '.'),
        );

        if (
            km.trim() === '' ||
            !Number.isFinite(serviceKm) ||
            serviceKm < 0 ||
            serviceKm > totalKm
        ) {
            Alert.alert(
                'Invalid distance',
                'Service km must be between zero and the current bicycle total.',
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
            Alert.alert(
                'Unable to save',
                'Please check the service details.',
            );

            return;
        }

        router.back();
    };

    return (
        <Screen
            footer={
                <AppButton
                    title={
                        isSaving
                            ? 'Saving...'
                            : replacing
                                ? 'Continue to replacement'
                                : 'Save Changes'
                    }
                    icon={replacing ? 'forward' : 'check'}
                    segmented
                    loading={isSaving}
                    disabled={isSaving}
                    onPress={handleSave}
                />
            }
        >
            <ScreenHeader
                title="Record service"
                variant="secondary"
                onBack={() => router.back()}
            />

            {/* Service information */}

            <View style={styles.section}>
                <SectionHeader title="Service information" />

                <Card style={styles.form}>
                    <SelectField
                        label="Service type"
                        required
                        value={type}
                        onChange={changeType}
                        options={[
                            {
                                label: 'Repair',
                                value: 'repair',
                            },
                            {
                                label: 'Maintenance',
                                value: 'maintenance',
                            },
                            {
                                label: 'Replacement',
                                value: 'replacement',
                            },
                        ]}
                    />

                    <SelectField
                        label="Component"
                        required
                        value={componentId}
                        onChange={(value) =>
                            setComponentId(
                                value as ServiceComponentId,
                            )
                        }
                        options={componentOptions}
                    />

                    {!replacing && (
                        <>
                            <FormField
                                label="Description"
                                required
                                value={description}
                                onChangeText={setDescription}
                                placeholder={
                                    type === 'repair'
                                        ? 'e.g. Fixed a puncture'
                                        : 'e.g. Adjusted brakes'
                                }
                            />

                            <DateField
                                label="Service date"
                                required
                                value={date}
                                onChange={setDate}
                                maximumDate={new Date()}
                            />

                            <FormField
                                label="Total km at service"
                                required
                                value={km}
                                onChangeText={setKm}
                                keyboardType="decimal-pad"
                                suffix="km"
                                hint={
                                    `Current total: ${
                                        totalKm.toLocaleString(
                                            locale === 'he'
                                                ? 'he-IL'
                                                : 'en-US',
                                        )
                                    } km`
                                }
                            />
                        </>
                    )}
                </Card>
            </View>

            {!replacing && (
                <>
                    {/* Service provider */}

                    <View style={styles.section}>
                        <SectionHeader title="Service provider" />

                        <Card>
                            <ServiceProviderField
                                value={method}
                                onChange={setMethod}
                                disabled={isSaving}
                            />
                        </Card>
                    </View>

                    {/* Notes */}

                    <View style={styles.section}>
                        <SectionHeader title="Notes" />

                        <Card>
                            <FormField
                                label="Additional information"
                                optional
                                value={notes}
                                onChangeText={setNotes}
                                multiline
                                placeholder="Additional information..."
                            />
                        </Card>
                    </View>
                </>
            )}

            {/* Information notice */}

            <View
                style={[
                    styles.notice,
                    { direction },
                ]}
            >
                <AppIcon
                    name="info"
                    size={24}
                    color={colors.textSecondary}
                />

                <AppText
                    color={colors.textSecondary}
                    style={styles.noticeText}
                >
                    {replacing
                        ? 'Replacing a component will archive its previous installation and start tracking the new component.'
                        : "Recording a service will not change the component's installation date or your bicycle's total km."}
                </AppText>
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    section: {
        gap: spacing.md,
    },

    form: {
        gap: spacing.lg,
    },

    notice: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: spacing.smPlus,
        paddingHorizontal: spacing.xxs,
    },

    noticeText: {
        flex: 1,
        fontSize: typography.captionCompact.fontSize,
        lineHeight: typography.captionCompact.lineHeight,
        includeFontPadding: false,
    },
});