import { useState } from 'react';

import {
    View,
    StyleSheet,
    Pressable,
    Alert,
} from 'react-native';

import { useRouter } from 'expo-router';

import {
    ArrowLeft,
    Check,
} from 'lucide-react-native';

import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppText } from '@/components/ui/AppText';
import { AppButton } from '@/components/ui/AppButton';
import { FormField } from '@/components/ui/FormField';
import { DateField } from '@/components/ui/DateField';

import { useGarage } from '@/context/GarageContext';

import {
    formatKm,
    getTodayDate,
    isValidDate,
} from '@/types/garage';

import { colors, spacing, radius } from '@/theme';
import {currencyConfig} from "@/config/currency";

export default function EditBicycleScreen() {
    const router = useRouter();

    const { garage, updateBicycle } = useGarage();
    const { bicycle } = garage;

    const [name, setName] = useState(bicycle.name);
    const [brand, setBrand] = useState(bicycle.brand);
    const [model, setModel] = useState(bicycle.model);

    const [serialNumber, setSerialNumber] = useState(
        bicycle.serialNumber ?? '',
    );

    const [purchaseDate, setPurchaseDate] = useState(
        bicycle.purchasedAt ?? '',
    );

    const [purchasePrice, setPurchasePrice] = useState(
        bicycle.purchasePrice?.toString() ?? '',
    );

    const [notes, setNotes] = useState(
        bicycle.notes ?? '',
    );

    const handleSave = () => {
        if (name.trim() === '') {
            Alert.alert(
                'Missing bicycle name',
                'Please enter a name for your bicycle.',
            );

            return;
        }

        if (
            purchaseDate !== '' &&
            (
                !isValidDate(purchaseDate) ||
                purchaseDate > getTodayDate()
            )
        ) {
            Alert.alert(
                'Invalid purchase date',
                'Select a valid date that is not in the future.',
            );

            return;
        }

        const price =
            purchasePrice.trim() === ''
                ? undefined
                : Number(
                    purchasePrice.replace(',', '.'),
                );

        if (
            price !== undefined &&
            (
                !Number.isFinite(price) ||
                price < 0
            )
        ) {
            Alert.alert(
                'Invalid purchase price',
                'Enter a valid non-negative price.',
            );

            return;
        }

        const saved = updateBicycle({
            name: name.trim(),
            brand: brand.trim(),
            model: model.trim(),

            serialNumber:
                serialNumber.trim() || undefined,

            purchasedAt:
                purchaseDate || undefined,

            purchasePrice: price,

            notes:
                notes.trim() || undefined,
        });

        if (!saved) {
            Alert.alert(
                'Unable to save',
                'Please check the bicycle information.',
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
                    Edit bicycle
                </AppText>
            </View>

            <Card style={styles.preview}>
                <AppText variant="h2">
                    {name.trim() || 'My Electric Bike'}
                </AppText>

                <AppText color={colors.textSecondary}>
                    {formatKm(bicycle.totalMileageKm)}
                </AppText>
            </Card>

            <View style={styles.section}>
                <AppText variant="h3">
                    General information
                </AppText>

                <FormField
                    label="Bicycle name"
                    value={name}
                    onChangeText={setName}
                    placeholder="My Electric Bike"
                    maxLength={80}
                />

                <FormField
                    label="Brand"
                    value={brand}
                    onChangeText={setBrand}
                    placeholder="Optional"
                    maxLength={80}
                />

                <FormField
                    label="Model"
                    value={model}
                    onChangeText={setModel}
                    placeholder="Optional"
                    maxLength={80}
                />

                <FormField
                    label="Frame serial number"
                    value={serialNumber}
                    onChangeText={setSerialNumber}
                    placeholder="Optional"
                    autoCapitalize="characters"
                    autoCorrect={false}
                    maxLength={100}
                    hint="Useful for identification in case of theft."
                />
            </View>

            <View style={styles.divider} />

            <View style={styles.section}>
                <AppText variant="h3">
                    Purchase information
                </AppText>

                <DateField
                    label="Purchase date"
                    value={purchaseDate}
                    onChange={setPurchaseDate}
                    maximumDate={new Date()}
                    clearable
                />

                <FormField
                    label={`Purchase price (${currencyConfig.symbol})`}
                    value={purchasePrice}
                    onChangeText={setPurchasePrice}
                    keyboardType="decimal-pad"
                    placeholder="Optional"
                    hint="Original purchase price of the bicycle."
                />
            </View>

            <View style={styles.divider} />

            <View style={styles.section}>
                <AppText variant="h3">
                    Additional information
                </AppText>

                <FormField
                    label="Notes"
                    value={notes}
                    onChangeText={setNotes}
                    multiline
                    placeholder="Additional bicycle information..."
                />
            </View>

            <AppButton
                title="Save changes"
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

    preview: {
        alignItems: 'center',
        gap: spacing.sm,
        paddingVertical: spacing.xl,
    },

    bicycleIcon: {
        width: 100,
        height: 100,
        borderRadius: radius.xl,
        backgroundColor: colors.surfaceElevated,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: spacing.sm,
    },

    section: {
        gap: spacing.md,
    },

    divider: {
        height: 1,
        backgroundColor: colors.divider,
    },
});