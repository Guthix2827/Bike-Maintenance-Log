import { useState } from 'react';

import {
    View,
    StyleSheet,
    Pressable,
    Alert,
} from 'react-native';

import {
    useLocalSearchParams,
    useRouter,
} from 'expo-router';

import {
    ArrowLeft,
    ArrowRight,
    Check,
    Info,
} from 'lucide-react-native';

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

import { colors, spacing, radius } from '@/theme';
import {currencyConfig} from "@/config/currency";

type FormServiceType =
    | ServiceType
    | 'replacement';

export default function ServiceFormScreen() {
    const router = useRouter();

    const { id } = useLocalSearchParams<{
        id?: string;
    }>();

    const { garage, addService } = useGarage();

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
    const [cost, setCost] = useState('');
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

    const handleSave = () => {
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

        const serviceCost =
            cost.trim() === ''
                ? null
                : Number(cost.replace(',', '.'));

        if (
            serviceCost !== null &&
            (
                !Number.isFinite(serviceCost) ||
                serviceCost < 0
            )
        ) {
            Alert.alert(
                'Invalid cost',
                'Enter a valid non-negative cost.',
            );

            return;
        }

        const saved = addService({
            type,
            componentId,
            description: description.trim(),
            servicedAt: date,
            servicedAtKm: serviceKm,
            method,
            cost: serviceCost,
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
                    variant="h1"
                    style={styles.flex}
                >
                    Record service
                </AppText>
            </View>

            <SelectField
                label="Service type"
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
                value={componentId}
                onChange={(value) =>
                    setComponentId(
                        value as ServiceComponentId,
                    )
                }
                options={componentOptions}
            />

            {replacing ? (
                <Card style={styles.notice}>
                    <Info
                        size={22}
                        color={colors.primary}
                    />

                    <AppText
                        style={styles.flex}
                        color={colors.textSecondary}
                    >
                        Replacing a component will archive
                        its previous installation and
                        start tracking the new component.
                    </AppText>
                </Card>
            ) : (
                <>
                    <FormField
                        label="Description"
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
                        value={date}
                        onChange={setDate}
                        maximumDate={new Date()}
                    />

                    <FormField
                        label="Total km at service"
                        value={km}
                        onChangeText={setKm}
                        keyboardType="decimal-pad"
                        hint={`Current total: ${totalKm.toLocaleString('en-US')} km`}
                    />

                    <View style={styles.section}>
                        <AppText variant="label">
                            Performed by
                        </AppText>

                        <View style={styles.options}>
                            {(
                                [
                                    {
                                        label: 'Self',
                                        value: 'self',
                                    },
                                    {
                                        label: 'Repair shop',
                                        value: 'professional',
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
                                        selected:
                                            method === option.value,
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
                    </View>

                    <FormField
                        label={`Service cost (${currencyConfig.symbol})`}
                        value={cost}
                        onChangeText={setCost}
                        keyboardType="decimal-pad"
                        placeholder="Optional"
                        hint="Leave empty if unknown, or enter 0 if free."
                    />

                    <FormField
                        label="Notes"
                        value={notes}
                        onChangeText={setNotes}
                        multiline
                        placeholder="Additional information..."
                    />

                    <Card style={styles.notice}>
                        <Info
                            size={22}
                            color={colors.primary}
                        />

                        <AppText
                            style={styles.flex}
                            color={colors.textSecondary}
                        >
                            Recording a service will not
                            change the component's installation
                            date or your bicycle's total km.
                        </AppText>
                    </Card>
                </>
            )}

            <AppButton
                title={
                    replacing
                        ? 'Continue to replacement'
                        : 'Save service'
                }
                icon={replacing ? ArrowRight : Check}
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
        gap: spacing.sm,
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