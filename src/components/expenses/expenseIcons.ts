import type {
    ExpenseCategory,
} from '@/types/expense';

import type {
    IconName,
} from '@/components/ui/iconRegistry';

export const expenseCategoryIcons: Record<
    ExpenseCategory,
    IconName
> = {
    bicycle: 'bike',
    parts: 'motor',
    battery: 'battery',
    repair: 'maintenance',
    maintenance: 'settings',
    accessories: 'lock',
    other: 'more',
};