import type { GarageData } from '@/types/garage';
import { mockDashboard } from './dashboard';

export const mockGarage: GarageData = {
    bicycle: { ...mockDashboard.bicycle },

    replacementHistory: [],
    serviceHistory: [],

    components: [
        {
            id: 'front-brakes',
            name: 'Front brakes',
            installedAt: '2026-10-12',
            installedAtKm: 1800,
        },
        {
            id: 'rear-brakes',
            name: 'Rear brakes',
            installedAt: '2026-09-24',
            installedAtKm: 1450,
        },
        {
            id: 'front-wheel',
            name: 'Front wheel',
            installedAt: '2026-06-15',
            installedAtKm: 600,
        },
        {
            id: 'rear-wheel',
            name: 'Rear wheel',
            installedAt: '2026-11-02',
            installedAtKm: 2150,
        },
        {
            id: 'motor',
            name: 'Motor',
            installedAt: '2026-03-10',
            installedAtKm: 0,
        },
        {
            id: 'battery',
            name: 'Battery',
            installedAt: '2026-03-10',
            installedAtKm: 0,
            voltage: 48,
        },
    ],
};