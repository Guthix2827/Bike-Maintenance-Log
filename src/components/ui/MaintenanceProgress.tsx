import { ProgressBar } from './ProgressBar';

import {
    maintenanceTones,
    type MaintenanceTone,
} from '@/theme';

type MaintenanceProgressProps = {
    progress: number;
    tone: MaintenanceTone;
    height?: number;
    accessibilityLabel?: string;
    accessibilityValueText?: string;
};

export function MaintenanceProgress({
                                        progress,
                                        tone,
                                        height,
                                        accessibilityLabel,
                                        accessibilityValueText,
                                    }: MaintenanceProgressProps) {
    const appearance = maintenanceTones[tone];

    return (
        <ProgressBar
            progress={progress}
            color={appearance.progress}
            trackColor={appearance.track}
            height={height}
            accessibilityLabel={accessibilityLabel}
            accessibilityValueText={
                accessibilityValueText
            }
        />
    );
}