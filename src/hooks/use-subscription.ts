import { useState, useCallback, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { SubscriptionTier } from '@/lib/subscription/constants';

export interface UsageStats {
  scansThisMonth: number;
  productsCount: number;
  categoriesCount: number;
}

export interface UsageLimits {
  monthlyScans: number;
  products: number;
  categories: number;
  hasExport: boolean;
  hasApiAccess: boolean;
  hasPrioritySupport: boolean;
}

export interface UsageStatus {
  current: UsageStats;
  limits: UsageLimits;
  isWithinLimits: boolean;
  scansRemaining: number;
  productsRemaining: number;
  categoriesRemaining: number;
}

export function useSubscription() {
  const [loading, setLoading] = useState(true);
  const [subscription, setSubscription] = useState<{
    plan: SubscriptionTier;
    status: string;
    current_period_end?: string;
    cancel_at?: string;
  } | null>(null);
  const [usage, setUsage] = useState<UsageStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient();

  const fetchSubscription = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data: sub, error: subError } = await supabase
        .from('subscriptions')
        .select('plan, status, current_period_end, cancel_at')
        .eq('user_id', (await supabase.auth.getUser()).data.user?.id)
        .single();

      if (subError && subError.code !== 'PGRST116') {
        throw subError;
      }

      const plan = sub?.plan || 'free';
      setSubscription({
        plan,
        status: sub?.status || 'active',
        current_period_end: sub?.current_period_end,
        cancel_at: sub?.cancel_at,
      });

      const { data: usageData, error: usageError } = await supabase
        .rpc('get_user_usage_stats');

      if (usageError) {
        console.warn('Usage stats RPC not available, using estimates');
        setUsage({ scansThisMonth: 0, productsCount: 0, categoriesCount: 0 });
      } else {
        setUsage(usageData);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch subscription');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSubscription();
  }, [fetchSubscription]);

  const getLimits = useCallback((): UsageLimits => {
    const plan = subscription?.plan || 'free';
    const limits: Record<SubscriptionTier, UsageLimits> = {
      free: {
        monthlyScans: 100,
        products: 500,
        categories: 10,
        hasExport: false,
        hasApiAccess: false,
        hasPrioritySupport: false,
      },
      pro: {
        monthlyScans: 1000,
        products: Infinity,
        categories: Infinity,
        hasExport: true,
        hasApiAccess: false,
        hasPrioritySupport: false,
      },
      premium: {
        monthlyScans: 5000,
        products: Infinity,
        categories: Infinity,
        hasExport: true,
        hasApiAccess: false,
        hasPrioritySupport: true,
      },
      business: {
        monthlyScans: Infinity,
        products: Infinity,
        categories: Infinity,
        hasExport: true,
        hasApiAccess: true,
        hasPrioritySupport: true,
      },
    };
    return limits[plan];
  }, [subscription?.plan]);

  const getUsageStatus = useCallback((): UsageStatus => {
    const currentUsage = usage || { scansThisMonth: 0, productsCount: 0, categoriesCount: 0 };
    const limits = getLimits();

    return {
      current: currentUsage,
      limits,
      isWithinLimits: true,
      scansRemaining: limits.monthlyScans === Infinity
        ? Infinity
        : Math.max(0, limits.monthlyScans - currentUsage.scansThisMonth),
      productsRemaining: limits.products === Infinity
        ? Infinity
        : Math.max(0, limits.products - currentUsage.productsCount),
      categoriesRemaining: limits.categories === Infinity
        ? Infinity
        : Math.max(0, limits.categories - currentUsage.categoriesCount),
    };
  }, [usage, getLimits]);

  const canScan = useCallback((): boolean => {
    const status = getUsageStatus();
    return status.limits.monthlyScans === Infinity || status.scansRemaining > 0;
  }, [getUsageStatus]);

  const canCreateProduct = useCallback((): boolean => {
    const status = getUsageStatus();
    return status.limits.products === Infinity || status.productsRemaining > 0;
  }, [getUsageStatus]);

  const canCreateCategory = useCallback((): boolean => {
    const status = getUsageStatus();
    return status.limits.categories === Infinity || status.categoriesRemaining > 0;
  }, [getUsageStatus]);

  const canExport = useCallback((): boolean => {
    return getLimits().hasExport;
  }, [getLimits]);

  const canUseApi = useCallback((): boolean => {
    return getLimits().hasApiAccess;
  }, [getLimits]);

  const isCanceled = subscription?.cancel_at !== undefined;

  const isActive = subscription?.status === 'active' || subscription?.status === 'trialing';

  return {
    subscription,
    usage: usage || { scansThisMonth: 0, productsCount: 0, categoriesCount: 0 },
    loading,
    error,
    usageStatus: getUsageStatus(),
    canScan,
    canCreateProduct,
    canCreateCategory,
    canExport,
    canUseApi,
    isActive,
    isCanceled,
    refresh: fetchSubscription,
  };
}
