export type SubscriptionTier = 'free' | 'pro' | 'premium' | 'business';

export interface SubscriptionPlan {
  id: SubscriptionTier;
  name: string;
  price: number;
  interval: 'month' | 'year';
  features: string[];
  limits: {
    monthlyScans: number;
    products: number;
    categories: number;
    receiptHistoryMonths: number;
    hasExport: boolean;
    exportFormats: ('csv' | 'pdf')[];
    hasApiAccess: boolean;
    hasPrioritySupport: boolean;
  };
}

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    interval: 'month',
    features: [
      '100 monthly scans',
      'Up to 500 products',
      'Up to 10 categories',
      '6 months receipt history',
    ],
    limits: {
      monthlyScans: 100,
      products: 500,
      categories: 10,
      receiptHistoryMonths: 6,
      hasExport: false,
      exportFormats: [],
      hasApiAccess: false,
      hasPrioritySupport: false,
    },
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 4.99,
    interval: 'month',
    features: [
      '1,000 monthly scans',
      'Unlimited products',
      'Unlimited categories',
      'Unlimited receipt history',
      'CSV export',
      'Email support',
    ],
    limits: {
      monthlyScans: 1000,
      products: Infinity,
      categories: Infinity,
      receiptHistoryMonths: Infinity,
      hasExport: true,
      exportFormats: ['csv'],
      hasApiAccess: false,
      hasPrioritySupport: false,
    },
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 14.99,
    interval: 'month',
    features: [
      '5,000 monthly scans',
      'Unlimited products',
      'Unlimited categories',
      'Unlimited receipt history',
      'CSV + PDF export',
      'Priority email support',
    ],
    limits: {
      monthlyScans: 5000,
      products: Infinity,
      categories: Infinity,
      receiptHistoryMonths: Infinity,
      hasExport: true,
      exportFormats: ['csv', 'pdf'],
      hasApiAccess: false,
      hasPrioritySupport: true,
    },
  },
  {
    id: 'business',
    name: 'Business',
    price: 49.99,
    interval: 'month',
    features: [
      'Unlimited scans',
      'Unlimited products',
      'Unlimited categories',
      'Unlimited receipt history',
      'CSV + PDF export',
      'API access',
      'Dedicated support',
      'Custom integrations',
    ],
    limits: {
      monthlyScans: Infinity,
      products: Infinity,
      categories: Infinity,
      receiptHistoryMonths: Infinity,
      hasExport: true,
      exportFormats: ['csv', 'pdf'],
      hasApiAccess: true,
      hasPrioritySupport: true,
    },
  },
];

export function getPlanById(tier: SubscriptionTier): SubscriptionPlan | undefined {
  return SUBSCRIPTION_PLANS.find(plan => plan.id === tier);
}

export function canUserScan(plan: SubscriptionTier, currentUsage: number): boolean {
  const planDetails = getPlanById(plan);
  if (!planDetails) return false;
  if (planDetails.limits.monthlyScans === Infinity) return true;
  return currentUsage < planDetails.limits.monthlyScans;
}

export function getRemainingScans(plan: SubscriptionTier, currentUsage: number): number {
  const planDetails = getPlanById(plan);
  if (!planDetails) return 0;
  if (planDetails.limits.monthlyScans === Infinity) return Infinity;
  return Math.max(0, planDetails.limits.monthlyScans - currentUsage);
}
