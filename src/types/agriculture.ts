export type AgriModuleId =
  | 'dashboard'
  | 'crops'
  | 'tasks'
  | 'labour'
  | 'equipment'
  | 'expenses'
  | 'irrigation'
  | 'fertilizer'
  | 'market'
  | 'reports';

export interface CropRecord {
  id: string;
  name: string;
  field: string;
  acres: number;
  sowingDate: string;
  harvestDate: string;
  stage: 'Sowing' | 'Growing' | 'Flowering' | 'Ready' | 'Harvested' | 'Closed';
  expectedYieldKg: number;
}

export interface FarmTask {
  id: string;
  title: string;
  field: string;
  assignedTo: string;
  dueDate: string;
  status: 'Pending' | 'In Progress' | 'Done';
}

export interface LabourWorker {
  id: string;
  name: string;
  role: string;
  phone: string;
  dailyWage: number;
  attendance: 'Present' | 'Half-Day' | 'Absent';
}

export interface EquipmentItem {
  id: string;
  name: string;
  type: 'Tractor' | 'Pump' | 'Sprayer' | 'Tools';
  lastService: string;
  nextService: string;
  status: 'Active' | 'Service Due' | 'Repair';
}

export interface FarmExpense {
  id: string;
  category: 'Seeds' | 'Fertilizer' | 'Labour' | 'Fuel' | 'Equipment';
  title: string;
  amount: number;
  date: string;
}

export interface FarmIncome {
  id: string;
  crop: string;
  buyer: string;
  weightKg: number;
  amount: number;
  date: string;
}

export interface IrrigationSchedule {
  id: string;
  field: string;
  crop: string;
  method: 'Drip' | 'Sprinkler' | 'Flood';
  frequency: string;
  nextTime: string;
  lastWatered: string;
  reminderOn: boolean;
}

export interface FertilizerRecord {
  id: string;
  crop: string;
  field: string;
  fertilizerName: string;
  dosage: string;
  appliedDate: string;
  notes: string;
}

export interface MandiMarketPrice {
  id: string;
  crop: string;
  market: string;
  minPerKg: number;
  maxPerKg: number;
  modalPerKg: number;
  trend: 'up' | 'down' | 'flat';
}

export interface AgricultureData {
  crops: CropRecord[];
  tasks: FarmTask[];
  workers: LabourWorker[];
  equipment: EquipmentItem[];
  expenses: FarmExpense[];
  incomes: FarmIncome[];
  irrigations: IrrigationSchedule[];
  fertilizers: FertilizerRecord[];
  marketPrices: MandiMarketPrice[];
}
