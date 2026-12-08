import { Settings } from 'lucide-react-native';
import { PlaceholderScreen } from '@/components/ui/PlaceholderScreen';

export default function SettingsScreen() {
    return (
        <PlaceholderScreen
            title="Settings"
            description="Manage application preferences, notifications and backups."
            icon={Settings}
        />
    );
}