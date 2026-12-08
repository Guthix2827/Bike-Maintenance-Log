import { useState } from 'react';
import { currencyConfig } from '@/config/currency';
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

import { ArrowLeft, Check, Info } from 'lucide-react-native';

import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { AppButton } from '@/components/ui/AppButton';
import { FormField } from '@/components/ui/FormField';

import { useGarage } from '@/context/GarageContext';

import {
    getTodayDate,
    isValidDate,
    type BikeComponent,
    type InstallationMethod,
} from '@/types/garage';

import { colors, spacing, radius } from '@/theme';

export default function ComponentFormScreen() {
    const router = useRouter();

    const { id, mode } = useLocalSearchParams<{
        id: string;
        mode: string;
    }>();

    const { garage } = useGarage();

    const component = garage.components.find(
        (item) => item.id === id,
    );

    if (!component) {
        return (
            <Screen>
                <AppText variant="h1">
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

    const {
        garage,
        updateComponent,
        replaceComponent,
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

    const [power, setPower] = useState(
        replacing
            ? ''
            : component.powerWatts?.toString() ?? '',
    );

    const [notes, setNotes] = useState(
        replacing ? '' : component.notes ?? '',
    );

    const [cost, setCost] = useState('');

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

    const handleSave = () => {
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
            !validPositiveNumber(capacity) ||
            !validPositiveNumber(power)
        ) {
            Alert.alert(
                'Invalid specification',
                'Specifications must be positive numbers.',
            );

            return;
        }

        const replacementCost =
            cost.trim() === ''
                ? null
                : parseNumber(cost);

        if (
            replacementCost !== null &&
            (
                !Number.isFinite(replacementCost) ||
                replacementCost < 0
            )
        ) {
            Alert.alert(
                'Invalid cost',
                'Enter a valid non-negative cost.',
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
                    : undefined,

            powerWatts:
                component.id === 'motor'
                    ? optionalNumber(power)
                    : undefined,
        };

        if (replacing) {
            replaceComponent({
                component: updatedComponent,
                replacedAt: installationDate,
                replacedAtKm: installationKm,
                method,
                cost: replacementCost,
                notes: notes.trim() || undefined,
            });
        } else {
            updateComponent(updatedComponent);
        }

        router.back();
    };

    return (
        <Screen>
            <View style={styles.header}>
                <Pressable
                    style={styles.backButton}
                    onPress={() => router.back()}
                    accessibilityRole="button"
                    accessibilityLabel="Go back"
                >
                    <ArrowLeft
                        size={24}
                        color={colors.text}
                    />
                </Pressable>

                <AppText
                    variant="h2"
                    style={styles.flex}
                >
                    {replacing
                        ? 'Record replacement'
                        : 'Edit component'}
                </AppText>
            </View>

            <Card style={styles.section}>
                <AppText
                    variant="caption"
                    color={colors.textSecondary}
                >
                    Component
                </AppText>

                <AppText variant="h2">
                    {component.name}
                </AppText>
            </Card>

            <View style={styles.section}>
                <AppText variant="h3">
                    Installation
                </AppText>

                <DateField
                    label="Installation date"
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
                    label="Total km at installation"
                    value={km}
                    onChangeText={setKm}
                    keyboardType="decimal-pad"
                    placeholder="0"
                    hint={`Current total: ${totalKm.toLocaleString('en-US')} km`}
                />
            </View>

            <View style={styles.section}>
                <AppText variant="h3">
                    Specifications
                </AppText>

                <FormField
                    label="Brand"
                    value={brand}
                    onChangeText={setBrand}
                    placeholder="Optional"
                />

                <FormField
                    label="Model"
                    value={model}
                    onChangeText={setModel}
                    placeholder="Optional"
                />

                {component.id === 'battery' && (
                    <>
                        <SelectField
                            label="Voltage"
                            value={voltage}
                            onChange={setVoltage}
                            placeholder="Select battery voltage"
                            options={[
                                {
                                    label: 'Not specified',
                                    value: '',
                                },
                                ...BATTERY_VOLTAGES.map((voltage) => ({
                                    label: `${voltage} V`,
                                    value: String(voltage),
                                })),
                            ]}
                        />

                        <SelectField
                            label="Battery capacity"
                            value={capacity}
                            onChange={(value) => {
                                setCapacity(value);
                            }}
                            placeholder="Select battery capacity"
                            options={[
                                {
                                    label: 'Not specified',
                                    value: '',
                                },
                                ...BATTERY_CAPACITIES.map((value) => ({
                                    label: `${value} Ah`,
                                    value: String(value),
                                }))
                            ]}
                        />
                    </>
                )}

                {component.id === 'motor' && (
                    <FormField
                        label="Motor power (W)"
                        value={power}
                        onChangeText={setPower}
                        keyboardType="decimal-pad"
                        placeholder="Optional"
                    />
                )}
            </View>

            {replacing && (
                <View style={styles.section}>
                    <AppText variant="h3">
                        Replacement details
                    </AppText>

                    <AppText variant="label">
                        Installed by
                    </AppText>

                    <View style={styles.options}>
                        {(
                            [
                                {
                                    value: 'self',
                                    label: 'Self-installed',
                                },
                                {
                                    value: 'professional',
                                    label: 'Repair shop',
                                },
                            ] as const
                        ).map((option) => (
                            <Pressable
                                key={option.value}
                                onPress={() =>
                                    setMethod(option.value)
                                }
                                accessibilityRole="button"
                                accessibilityState={{
                                    selected: method === option.value,
                                }}
                                style={[
                                    styles.option,
                                    method === option.value &&
                                    styles.selectedOption,
                                ]}
                            >
                                <AppText
                                    variant="label"
                                    color={
                                        method === option.value
                                            ? colors.primary
                                            : colors.textSecondary
                                    }
                                >
                                    {option.label}
                                </AppText>
                            </Pressable>
                        ))}
                    </View>

                    <FormField
                        label={`Replacement cost (${currencyConfig.symbol})`}
                        value={cost}
                        onChangeText={setCost}
                        keyboardType="decimal-pad"
                        placeholder="Optional"
                    />
                </View>
            )}

            <FormField
                label="Notes"
                value={notes}
                onChangeText={setNotes}
                multiline
                placeholder="Additional information..."
            />

            {replacing && (
                <Card style={styles.notice}>
                    <Info
                        size={22}
                        color={colors.primary}
                    />

                    <AppText
                        color={colors.textSecondary}
                        style={styles.flex}
                    >
                        The previous component will be saved
                        in your replacement history.
                        Your bicycle's total km will not change.
                    </AppText>
                </Card>
            )}

            <AppButton
                title={
                    replacing
                        ? 'Save replacement'
                        : 'Save changes'
                }
                icon={Check}
                onPress={handleSave}
            />
        </Screen>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },

    backButton: {
        width: 48,
        height: 48,
        alignItems: 'center',
        justifyContent: 'center',
    },

    flex: {
        flex: 1,
    },

    section: {
        gap: spacing.md,
    },

    options: {
        flexDirection: 'row',
        gap: spacing.sm,
    },

    option: {
        flex: 1,
        minHeight: 52,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius.md,
    },

    selectedOption: {
        backgroundColor: colors.primaryMuted,
        borderColor: colors.primary,
    },

    notice: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: spacing.md,
    },
});