import type {
    ComponentId,
} from '@/types/garage';

export const DEFAULT_COMPONENTS = [
    {
        id: 'front-brakes',
        name: 'Front brakes',
    },
    {
        id: 'rear-brakes',
        name: 'Rear brakes',
    },
    {
        id: 'front-wheel',
        name: 'Front wheel',
    },
    {
        id: 'rear-wheel',
        name: 'Rear wheel',
    },
    {
        id: 'motor',
        name: 'Motor',
    },
    {
        id: 'battery',
        name: 'Battery',
    },
] as const satisfies readonly {
    id: ComponentId;
    name: string;
}[];