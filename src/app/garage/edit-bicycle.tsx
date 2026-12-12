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
import { useGarage } from '@/context/GarageContext';
import { getTodayDate, isValidDate } from '@/types/garage';
import { spacing } from '@/theme';

export default function EditBicycleScreen() {
    const { t } = useUiLocalization();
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
            Alert.alert(t('remaining.missing_bicycle_name'), t('remaining.please_enter_a_name_for_your_bicycle'));
            return;
        }

        if (purchaseDate !== '' && (!isValidDate(purchaseDate) || purchaseDate > getTodayDate())) {
            Alert.alert(
                t('remaining.invalid_purchase_date'),
                t('remaining.select_a_valid_date_that_is_not_in_the_future'),
            );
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
            Alert.alert(t('remaining.unable_to_save'), t('remaining.please_check_the_bicycle_information'));
            return;
        }

        router.back();
    };
    const canSave = name.trim().length > 0 && !isSaving;

    return (
        <Screen
            testID="bicycle-form-screen"
            footer={
                <AppButton
                    testID="bicycle-save"
                    title={isSaving ? t('remaining.saving') : t('review.save_changes')}
                    icon="check"
                    segmented
                    loading={isSaving}
                    disabled={!canSave}
                    onPress={handleSave}
                />
            }
        >
            <ScreenHeader
                title={t('ui.general_information')}
                variant="secondary"
                onBack={() => {
                    if (!isSaving) {
                        router.back();
                    }
                }}
            />
            <View style={styles.section}>
                <Card style={styles.form}>
                    <FormField
                        testID="bicycle-name"
                        label={t('ui.bicycle_name')}
                        required
                        editable={!isSaving}
                        value={name}
                        onChangeText={setName}
                        placeholder={t('ui.my_electric_bike')}
                        maxLength={80}
                    />
                    <FormField
                        testID="bicycle-brand"
                        label={t('ui.brand')}
                        optional
                        editable={!isSaving}
                        value={brand}
                        onChangeText={setBrand}
                        maxLength={80}
                    />
                    <FormField
                        testID="bicycle-model"
                        label={t('ui.model')}
                        optional
                        editable={!isSaving}
                        value={model}
                        onChangeText={setModel}
                        maxLength={80}
                    />
                    <DateField
                        testID="bicycle-purchase-date"
                        label={t('ui.purchase_date')}
                        optional
                        value={purchaseDate}
                        onChange={setPurchaseDate}
                        minimumDate={new Date(2026, 0, 1)}
                        maximumDate={new Date()}
                        clearable
                    />
                    <FormField
                        testID="bicycle-notes"
                        label={t('ui.notes')}
                        optional
                        editable={!isSaving}
                        value={notes}
                        onChangeText={setNotes}
                        multiline
                        placeholder={t('ui.additional_bicycle_information')}
                    />
                </Card>
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({ section: { gap: spacing.md }, form: { gap: spacing.lg } });
