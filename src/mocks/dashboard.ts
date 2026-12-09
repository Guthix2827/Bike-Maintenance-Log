import type { DashboardData } from '../types/dashboard';
import { defaultCurrencyCode } from '@/config/currency';

export const mockDashboard: DashboardData = {
  bicycle: {
    id: 'bike-001',
    name: 'My Electric Bike',
    brand: 'Electric Bicycle',
    model: 'Daily Rider',
    totalMileageKm: 2480,
    imageUri: null,
  },

  monthlyExpenses: 245,
  yearlyExpenses: 1845,
  currency: defaultCurrencyCode,

  maintenance: [
    {
      id: 'maintenance-001',
      bicycleId: 'bike-001',
      name: 'Front brake pads',
      description: 'Replacement overdue',
      progress: 100,
      status: 'overdue',
    },
    {
      id: 'maintenance-003',
      bicycleId: 'bike-001',
      name: 'Rear tire',
      description: 'Good condition',
      progress: 32,
      status: 'good',
    },
  ],
};
