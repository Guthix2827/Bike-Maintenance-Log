export type Bicycle = {
  id: string;
  name: string;
  brand: string;
  model: string;

  totalMileageKm: number;
  imageUri: string | null;

  serialNumber?: string;
  purchasedAt?: string;
  purchasePrice?: number;
  notes?: string;
};

export type BicycleUpdateInput = Pick<
    Bicycle,
    | 'name'
    | 'brand'
    | 'model'
    | 'serialNumber'
    | 'purchasedAt'
    | 'purchasePrice'
    | 'notes'
>;

export type MaintenanceStatus =
  | 'good'
  | 'due-soon'
  | 'overdue';

export type MaintenanceItem = {
  id: string;
  bicycleId: string;
  name: string;
  description: string;
  progress: number;
  status: MaintenanceStatus;
};

export type DashboardData = {
  bicycle: Bicycle;
  monthlyExpenses: number;
  yearlyExpenses: number;
  currency: string;
  maintenance: MaintenanceItem[];
};
