import { ChartNoAxesColumn } from 'lucide-react-native';
import { PlaceholderScreen } from '@/components/ui/PlaceholderScreen';

export default function ReportsScreen() {
    return (
        <PlaceholderScreen
            title="Reports"
            description="Review your expenses and generate annual reports."
            icon={ChartNoAxesColumn}
        />
    );
}