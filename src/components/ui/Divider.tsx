import {
    View,
    StyleSheet,
    PixelRatio,
} from 'react-native';

import { colors } from '@/theme';

export function Divider() {
    return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
    divider: {
        alignSelf: 'stretch',
        height: PixelRatio.roundToNearestPixel(1.5),
        backgroundColor: colors.divider,
        flexShrink: 0,
    },
});