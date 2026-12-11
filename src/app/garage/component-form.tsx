import { useState } from 'react';
import { DateField } from '@/components/ui/DateField';
import {
    View,
    StyleSheet,
    Pressable,
    Alert,
} from 'react-native';
import { SelectField } from '@/components/ui/SelectField';
import {
    BATTERY_VOLTAGES,
    BATTERY_CAPACITIES,
} from '@/constants/battery';

import {
    useLocalSearchParams,
    useRouter,
} from 'expo-router';

import { AppIcon } from '@/components/ui/AppIcon';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { AppButton } from '@/components/ui/AppButton';
import { FormField } from '@/components/ui/FormField';

import type {
    IconName,
} from '@/components/ui/iconRegistry';

import {
    ServiceProviderField,
} from '@/components/garage/ServiceProviderField';

import { useLocalization } from '@/localization';

import { useGarage } from '@/context/GarageContext';

import {
    getTodayDate,
    isValidDate,
    type BikeComponent,
    type InstallationMethod,
} from '@/types/garage';

import { typography, colors, spacing, radius } from '@/theme';

const componentIcons: Record<
    BikeComponent['id'],
    IconName
> = {
    'front-brakes': 'brake',
    'rear-brakes': 'brake',
    'front-wheel': 'wheel',
    'rear-wheel': 'wheel',
    motor: 'motor',
    battery: 'battery',
};

export default function ComponentFormScreen() {
    const router = useRouter();

    const { id, mode } = useLocalSearchParams<{
        id: string;
        mode: string;
    }>();

    const {
        garage,
        updateComponent,
        replaceComponent,
    } = useGarage();

    const component = garage.components.find(
        (item) => item.id === id,
    );

    if (!component) {
        return (
            <Screen>
                <AppText variant="h1" accessibilityRole="header">
                    Component not found
                </AppText>

                <AppButton
                    title="Go back"
                    onPress={() => router.back()}
                />
            </Screen>
        );
    }

    return (
        <ComponentForm
            key={`${component.id}-${mode}`}
            component={component}
            replacing={mode === 'replace'}
        />
    );
}

type ComponentFormProps = {
    component: BikeComponent;
    replacing: boolean;
};

function ComponentForm({
                           component,
                           replacing,
                       }: ComponentFormProps) {
    const router = useRouter();
    const { locale, direction } = useLocalization();

    const {
        garage,
        updateComponent,
        replaceComponent,
        isSaving
    } = useGarage();

    const totalKm = garage.bicycle.totalMileageKm;

    const [date, setDate] = useState(
        replacing
            ? getTodayDate()
            : component.installedAt ?? '',
    );

    const [km, setKm] = useState(
        replacing
            ? String(totalKm)
            : component.installedAtKm?.toString() ?? '',
    );

    const [brand, setBrand] = useState(
        replacing ? '' : component.brand ?? '',
    );

    const [model, setModel] = useState(
        replacing ? '' : component.model ?? '',
    );

    const [voltage, setVoltage] = useState(
        replacing
            ? ''
            : component.voltage?.toString() ?? '',
    );

    const [capacity, setCapacity] = useState(
        replacing
            ? ''
            : component.capacityAh?.toString() ?? '',
    );

    const [notes, setNotes] = useState(
        replacing ? '' : component.notes ?? '',
    );

    const [method, setMethod] =
        useState<InstallationMethod>('self');

    const parseNumber = (value: string) =>
        Number(value.replace(',', '.'));

    const optionalNumber = (value: string) =>
        value.trim() === ''
            ? undefined
            : parseNumber(value);

    const validPositiveNumber = (value: string) =>
        value.trim() === '' ||
        (
            Number.isFinite(parseNumber(value)) &&
            parseNumber(value) > 0
        );

    const handleSave = async () => {
        if (isSaving) {
            return;
        }

        const installationDate = date.trim();
        const installationKm = parseNumber(km);

        if (
            (replacing || installationDate !== '') &&
            (
                !isValidDate(installationDate) ||
                installationDate > getTodayDate()
            )
        ) {
            Alert.alert(
                'Invalid date',
                'Enter a valid installation date in YYYY-MM-DD format.',
            );

            return;
        }

        if (
            (replacing || km.trim() !== '') &&
            (
                km.trim() === '' ||
                !Number.isFinite(installationKm) ||
                installationKm < 0 ||
                installationKm > totalKm
            )
        ) {
            Alert.alert(
                'Invalid distance',
                'Installation km must be between zero and the current bicycle total.',
            );

            return;
        }

        if (
            replacing &&
            (
                (
                    component.installedAt !== null &&
                    installationDate < component.installedAt
                ) ||
                (
                    component.installedAtKm !== null &&
                    installationKm < component.installedAtKm
                )
            )
        ) {
            Alert.alert(
                'Invalid replacement',
                'The replacement cannot precede the current component installation.',
            );

            return;
        }

        if (
            !validPositiveNumber(voltage) ||
            !validPositiveNumber(capacity)
        ) {
            Alert.alert(
                'Invalid specification',
                'Specifications must be positive numbers.',
            );

            return;
        }

        const updatedComponent: BikeComponent = {
            id: component.id,
            name: component.name,

            installedAt: installationDate || null,

            installedAtKm:
                km.trim() === ''
                    ? null
                    : installationKm,

            brand: brand.trim() || undefined,
            model: model.trim() || undefined,
            notes: notes.trim() || undefined,

            voltage:
                component.id === 'battery'
                    ? optionalNumber(voltage)
                    : undefined,

            capacityAh:
                component.id === 'battery'
                    ? optionalNumber(capacity)
                    : undefined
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
                'Unable to save',
                replacing
                    ? 'The replacement could not be saved.'
                    : 'The component could not be updated.',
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
                            : 'Save Changes'
                    }
                    icon="check"
                    segmented
                    loading={isSaving}
                    disabled={isSaving}
                    onPress={handleSave}
                />
            }
        >
            <ScreenHeader
                title={
                    replacing
                        ? 'Record replacement'
                        : 'Edit component'
                }
                variant="secondary"
                onBack={() => {
                    if (!isSaving) {
                        router.back();
                    }
                }}
            />

            {/* Component overview */}

            <Card
                style={[
                    styles.overview,
                    { direction },
                ]}
            >
                <View style={styles.componentIcon}>
                    <AppIcon
                        name={componentIcons[component.id]}
                        size="xxl"
                        color={colors.primary}
                    />
                </View>

                <View style={styles.overviewDetails}>
                    <AppText style={styles.componentName}>
                        {component.name}
                    </AppText>

                    <AppText
                        color={colors.textSecondary}
                        style={styles.componentCaption}
                    >
                        {replacing
                            ? 'Component to replace'
                            : 'Component details'}
                    </AppText>
                </View>
            </Card>

            {/* Installation */}

            <View style={styles.section}>
                <SectionHeader title="Installation" />

                <Card style={styles.form}>
                    <DateField
                        label="Installation date"
                        required={replacing}
                        optional={!replacing}
                        value={date}
                        onChange={setDate}
                        maximumDate={new Date()}
                        minimumDate={
                            replacing && component.installedAt
                                ? new Date(
                                    `${component.installedAt}T00:00:00`,
                                )
                                : undefined
                        }
                        clearable={!replacing}
                        hint={
                            replacing
                                ? 'Date the new component was installed.'
                                : 'Leave empty if unknown.'
                        }
                    />

                    <FormField
                        editable={!isSaving}
                        label="Total km at installation"
                        required={replacing}
                        optional={!replacing}
                        value={km}
                        onChangeText={setKm}
                        keyboardType="decimal-pad"
                        placeholder="0"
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
                </Card>
            </View>

            {/* Specifications */}

            <View style={styles.section}>
                <SectionHeader title="Specifications" />

                <Card style={styles.form}>
                    <FormField
                        editable={!isSaving}
                        label="Brand"
                        optional
                        value={brand}
                        onChangeText={setBrand}
                        placeholder="Enter brand"
                    />

                    <FormField
                        editable={!isSaving}
                        label="Model"
                        optional
                        value={model}
                        onChangeText={setModel}
                        placeholder="Enter model"
                    />

                    {component.id === 'battery' && (
                        <>
                            <SelectField
                                label="Voltage"
                                optional
                                value={voltage}
                                onChange={setVoltage}
                                placeholder="Not specified"
                                options={[
                                    {
                                        label: 'Not specified',
                                        value: '',
                                    },
                                    ...BATTERY_VOLTAGES.map(
                                        (value) => ({
                                            label: `${value} V`,
                                            value: String(value),
                                        }),
                                    ),
                                ]}
                            />

                            <SelectField
                                label="Battery capacity"
                                optional
                                value={capacity}
                                onChange={setCapacity}
                                placeholder="Not specified"
                                options={[
                                    {
                                        label: 'Not specified',
                                        value: '',
                                    },
                                    ...BATTERY_CAPACITIES.map(
                                        (value) => ({
                                            label: `${value} Ah`,
                                            value: String(value),
                                        }),
                                    ),
                                ]}
                            />
                        </>
                    )}
                </Card>
            </View>

            {/* Replacement details */}

            {replacing && (
                <View style={styles.section}>
                    <SectionHeader
                        title="Replacement details"
                    />

                    <Card>
                        <ServiceProviderField
                            label="Installed by"
                            selfLabel="Self-installed"
                            value={method}
                            onChange={setMethod}
                            disabled={isSaving}
                        />
                    </Card>
                </View>
            )}

            {/* Notes */}

            <View style={styles.section}>
                <SectionHeader title="Notes" />

                <Card>
                    <FormField
                        editable={!isSaving}
                        label="Additional information"
                        optional
                        value={notes}
                        onChangeText={setNotes}
                        multiline
                        placeholder="Additional information..."
                    />
                </Card>
            </View>

            {/* Replacement information */}

            {replacing && (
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
                        The previous component will be saved
                        in your replacement history.
                        Your bicycle's total km will not change.
                    </AppText>
                </View>
            )}
        </Screen>
    );
}

const styles = StyleSheet.create({
    overview: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },

    componentIcon: {
        width: 60,
        height: 60,
        flexShrink: 0,

        backgroundColor: colors.primaryMuted,
        borderRadius: radius.md,

        alignItems: 'center',
        justifyContent: 'center',
    },

    overviewDetails: {
        flex: 1,
        minWidth: 0,
        gap: spacing.xsPlus,
    },

    componentName: {
        ...typography.cardTitle,
        includeFontPadding: false,
    },

    componentCaption: {
        fontSize: 12,
        lineHeight: 16,
        includeFontPadding: false,
    },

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