import { useLocalization as useUiLocalization } from '@/localization';
import { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { AppButton } from '@/components/ui/AppButton';
import { FormField } from '@/components/ui/FormField';
import { DateField } from '@/components/ui/DateField';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useGarage } from '@/context/GarageContext';
import { getTodayDate, isValidDate } from '@/types/garage';
import { spacing } from '@/theme';

export default function EditBicycleScreen() {
    const { t: localize } = useUiLocalization();
    const router = useRouter();
    const { garage, updateBicycle, isSaving } = useGarage();
    const { bicycle } = garage;
    const [name, setName] = useState(bicycle.name);
    const [brand, setBrand] = useState(bicycle.brand ?? '');
    const [model, setModel] = useState(bicycle.model ?? '');
    const [purchaseDate, setPurchaseDate] = useState(bicycle.purchasedAt ?? '');
    const [notes, setNotes] = useState(bicycle.notes ?? '');
    const handleSave = async () => {
        if (isSaving) {
            return;
        }

        if (name.trim() === '') {
            Alert.alert('Missing bicycle name', 'Please enter a name for your bicycle.');
            return;
        }

        if (purchaseDate !== '' && (!isValidDate(purchaseDate) || purchaseDate > getTodayDate())) {
            Alert.alert('Invalid purchase date', 'Select a valid date that is not in the future.');
            return;
        }

        const saved = await updateBicycle({
            name: name.trim(),
            brand: brand.trim() || undefined,
            model: model.trim() || undefined,
            purchasedAt: purchaseDate || undefined,
            notes: notes.trim() || undefined,
        });

        if (!saved) {
            Alert.alert('Unable to save', 'Please check the bicycle information.');
            return;
        }

        router.back();
    };
    const canSave = name.trim().length > 0 && !isSaving;

    return (
        <Screen
            footer={
                <AppButton
                    title={isSaving ? 'Saving...' : 'Save changes'}
                    icon="check"
                    segmented
                    loading={isSaving}
                    disabled={!canSave}
                    onPress={handleSave}
                />
            }
        >
            <ScreenHeader
                title={localize('ui.edit_bicycle')}
                variant="secondary"
                onBack={() => {
                    if (!isSaving) {
                        router.back();
                    }
                }}
            />
            <View style={styles.section}>
                <SectionHeader title={localize('ui.general_information')} />
                <Card style={styles.form}>
                    <FormField
                        label={localize('ui.bicycle_name')}
                        required
                        editable={!isSaving}
                        value={name}
                        onChangeText={setName}
                        placeholder={localize('ui.my_electric_bike')}
                        maxLength={80}
                    />
                    <FormField
                        label={localize('ui.brand')}
                        optional
                        editable={!isSaving}
                        value={brand}
                        onChangeText={setBrand}
                        placeholder={localize('ui.enter_brand')}
                        maxLength={80}
                    />
                    <FormField
                        label={localize('ui.model')}
                        optional
                        editable={!isSaving}
                        value={model}
                        onChangeText={setModel}
                        placeholder={localize('ui.enter_model')}
                        maxLength={80}
                    />
                    <DateField
                        label={localize('ui.purchase_date')}
                        optional
                        value={purchaseDate}
                        onChange={setPurchaseDate}
                        maximumDate={new Date()}
                        clearable
                    />
                    <FormField
                        label={localize('ui.notes')}
                        optional
                        editable={!isSaving}
                        value={notes}
                        onChangeText={setNotes}
                        multiline
                        placeholder={localize('ui.additional_bicycle_information')}
                    />
                </Card>
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({ section: { gap: spacing.md }, form: { gap: spacing.lg } });
