import { CptCodeDefinition } from './types';

export const CPT_CODES_DATA: CptCodeDefinition[] = [
  { code: '99213', description: 'Office/outpatient visit, est, low MDM, 20-29 min', rvu: 1.30, category: 'Follow Up (Established)' },
  { code: '99214', description: 'Office/outpatient visit, est, mod MDM, 30-39 min', rvu: 1.92, category: 'Follow Up (Established)' },
  { code: '99215', description: 'Office/outpatient visit, est, high MDM, 40-54 min', rvu: 2.80, category: 'Follow Up (Established)' },
  { code: '99203', description: 'Office/outpatient visit, new, low MDM, 30-44 min', rvu: 1.60, category: 'New Patient' },
  { code: '99204', description: 'Office/outpatient visit, new, mod MDM, 45-59 min', rvu: 2.60, category: 'New Patient' },
  { code: '99205', description: 'Office/outpatient visit, new, high MDM, 60-74 min', rvu: 3.50, category: 'New Patient' },
  { code: '64615', description: 'Botox injection, chronic migraine', rvu: 0.99, category: 'Procedures' },
  { code: 'G2211', description: 'E/M visit complexity add-on', rvu: 0.33, category: 'Add-on Codes'}
];

export const CATEGORIES_ORDER = [
  'New Patient', 
  'Follow Up (Established)', 
  'Procedures', 
  'Add-on Codes'
];

export const STORAGE_KEYS = {
  HISTORY: 'rvuTrackerHistory',
  LAST_DATE: 'rvuTrackerLastSelectedDate',
  EXTRA_ANNUAL: 'rvuTrackerAdditionalAnnual'
};
