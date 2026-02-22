'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth/context';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Check, CreditCard, Crown, Sparkles, AlertTriangle, Download, Calendar, Loader2 } from 'lucide-react';
import { SUBSCRIPTION_PLANS, type SubscriptionTier } from '@/lib/subscription/constants';

interface Invoice {
  id: string;
  number: string;
  amount: number;
  currency: string;
  status: string;
  created: number;
  hosted_invoice_url: string | null;
  invoice_pdf: string | null;
}

interface Payment {
  id: string;
  amount: number;
  currency: string;
  status: string;
  created: number;
  receipt_url: string | null;
  description: string | null;
  payment_method: string | null;
}

const PLAN_FEATURES = {
  free: {
    icon: Sparkles,
    color: 'gray',
    features: ['10 receipts per month', 'Basic analytics', '1 device'],
  },
  pro: {
    icon: Crown,
    color: 'blue',
    features: ['100 receipts per month', 'Advanced analytics', '5 devices', 'Export to CSV'],
  },
  premium: {
    icon: Crown,
    color: 'purple',
    features: ['Unlimited receipts', 'AI insights', 'Unlimited devices', 'Export to PDF', 'Priority support'],
  },
  business: {
    icon: CreditCard,
    color: 'green',
    features: ['Everything in Premium', 'Team management', 'API access', 'Dedicated support', 'Custom integrations'],
  },
};

export default function SubscriptionPage() {
  const { user } = useAuth();
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  const [currentPlan, setCurrentPlan] = useState<SubscriptionTier>('free');
  const [subscriptionStatus, setSubscriptionStatus] = useState<string>('active');
  const [cancelAt, setCancelAt] = useState<string | null>(null);
  const [periodEnd, setPeriodEnd] = useState<string | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [cancelType, setCancelType] = useState<'at_period_end' | 'now'>('at_period_end');
  const [activeTab, setActiveTab] = useState<'plans' | 'history'>('plans');

  useEffect(() => {
    fetchSubscription();
    fetchPaymentHistory();
  }, []);

  const fetchSubscription = async () => {
    try {
      const { data } = await supabase
        .from('subscriptions')
        .select('plan, status, cancel_at, current_period_end')
        .eq('user_id', user?.id)
        .single();

      if (data) {
        setCurrentPlan(data.plan as SubscriptionTier);
        setSubscriptionStatus(data.status || 'active');
        setCancelAt(data.cancel_at);
        setPeriodEnd(data.current_period_end);
      }
    } catch (error) {
      console.error('Failed to fetch subscription:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPaymentHistory = async () => {
    try {
      const response = await fetch('/api/stripe/payments');
      const data = await response.json();
      if (data.invoices) setInvoices(data.invoices);
      if (data.payments) setPayments(data.payments);
    } catch (error) {
      console.error('Failed to fetch payment history:', error);
    }
  };

  const handleSubscribe = async (planId: string) => {
    if (planId === currentPlan) return;

    setProcessing(planId);
    try {
      const response = await fetch('/api/stripe/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priceId: planId }),
      });

      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (error) {
      console.error('Checkout error:', error);
    } finally {
      setProcessing(null);
    }
  };

  const handleCancel = async () => {
    setProcessing('canceling');
    try {
      const response = await fetch('/api/stripe/subscription/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: cancelType === 'now' ? 'cancel_now' : 'cancel_at_period_end' }),
      });

      const data = await response.json();
      if (data.success) {
        setShowCancelDialog(false);
        fetchSubscription();
      }
    } catch (error) {
      console.error('Cancel error:', error);
    } finally {
      setProcessing(null);
    }
  };

  const handleReactivate = async () => {
    setProcessing('reactivate');
    try {
      const response = await fetch('/api/stripe/subscription/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reactivate' }),
      });

      const data = await response.json();
      if (data.success) {
        fetchSubscription();
      }
    } catch (error) {
      console.error('Reactivate error:', error);
    } finally {
      setProcessing(null);
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount / 100);
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  const isCanceled = cancelAt !== null;
  const isActive = subscriptionStatus === 'active' || subscriptionStatus === 'trialing';

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Subscription</h1>
          <p className="text-gray-500">Manage your subscription and billing</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={activeTab === 'plans' ? 'default' : 'outline'}
            onClick={() => setActiveTab('plans')}
          >
            Plans
          </Button>
          <Button
            variant={activeTab === 'history' ? 'default' : 'outline'}
            onClick={() => setActiveTab('history')}
          >
            Payment History
          </Button>
        </div>
      </div>

      {activeTab === 'plans' && (
        <>
          {isCanceled && (
            <Card className="mb-6 border-amber-200 bg-amber-50">
              <CardContent className="py-4">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                  <div>
                    <p className="font-medium text-amber-800">
                      Your subscription will end on {cancelAt && formatDate(parseInt(cancelAt))}
                    </p>
                    <p className="text-sm text-amber-700">
                      You&apos;ll be downgraded to the Free plan after this date.
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    className="ml-auto"
                    onClick={handleReactivate}
                    disabled={processing === 'reactivate'}
                  >
                    {processing === 'reactivate' ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      'Reactivate'
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {SUBSCRIPTION_PLANS.map((plan) => {
              const planInfo = PLAN_FEATURES[plan.id as keyof typeof PLAN_FEATURES];
              const Icon = planInfo.icon;
              const isCurrent = currentPlan === plan.id;

              return (
                <Card
                  key={plan.id}
                  className={`relative ${
                    isCurrent
                      ? 'border-blue-500 border-2'
                      : plan.id === 'premium'
                      ? 'border-purple-500 border-2'
                      : ''
                  }`}
                >
                  {isCurrent && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <Badge className="bg-blue-500">Current Plan</Badge>
                    </div>
                  )}
                  {plan.id === 'premium' && !isCurrent && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <Badge className="bg-purple-500">Most Popular</Badge>
                    </div>
                  )}

                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Icon className={`w-5 h-5 ${
                        planInfo.color === 'blue'
                          ? 'text-blue-500'
                          : planInfo.color === 'purple'
                          ? 'text-purple-500'
                          : planInfo.color === 'green'
                          ? 'text-green-500'
                          : 'text-gray-500'
                      }`} />
                      {plan.name}
                    </CardTitle>
                    <CardDescription>
                      <span className="text-2xl font-bold">${plan.price}</span>
                      <span className="text-gray-500">/{plan.interval}</span>
                    </CardDescription>
                  </CardHeader>

                  <CardContent>
                    <ul className="space-y-2 mb-6">
                      {planInfo.features.map((feature, index) => (
                        <li key={index} className="flex items-start gap-2 text-sm">
                          <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                          {feature}
                        </li>
                      ))}
                    </ul>

                    <Button
                      variant={isCurrent ? 'outline' : plan.id === 'premium' ? 'default' : 'outline'}
                      className="w-full"
                      disabled={isCurrent || processing === plan.id}
                      onClick={() => handleSubscribe(plan.id)}
                    >
                      {processing === plan.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : isCurrent ? (
                        'Current Plan'
                      ) : (
                        <>
                          {currentPlan === 'free' && plan.id !== 'free' && 'Upgrade'}
                          {currentPlan !== 'free' && plan.price > SUBSCRIPTION_PLANS.find(p => p.id === currentPlan)!.price && 'Upgrade'}
                          {currentPlan !== 'free' && plan.price < SUBSCRIPTION_PLANS.find(p => p.id === currentPlan)!.price && 'Downgrade'}
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {currentPlan !== 'free' && isActive && !isCanceled && (
            <Card className="border-gray-200">
              <CardHeader>
                <CardTitle className="text-lg">Cancel Subscription</CardTitle>
                <CardDescription>
                  You can cancel your subscription at any time. You&apos;ll continue to have access until the end of your billing period.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  variant="outline"
                  className="text-red-600 border-red-200 hover:bg-red-50"
                  onClick={() => setShowCancelDialog(true)}
                >
                  Cancel Subscription
                </Button>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {activeTab === 'history' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Invoices
              </CardTitle>
            </CardHeader>
            <CardContent>
              {invoices.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No invoices yet</p>
              ) : (
                <div className="space-y-3">
                  {invoices.map((invoice) => (
                    <div
                      key={invoice.id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div>
                        <p className="font-medium">{invoice.number}</p>
                        <p className="text-sm text-gray-500">
                          {formatDate(invoice.created)} • {formatCurrency(invoice.amount, invoice.currency)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={invoice.status === 'paid' ? 'default' : 'secondary'}>
                          {invoice.status}
                        </Badge>
                        {invoice.invoice_pdf && (
                          <Button variant="ghost" size="sm" asChild>
                            <a href={invoice.invoice_pdf} target="_blank" rel="noopener noreferrer">
                              <Download className="w-4 h-4" />
                            </a>
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                Payment History
              </CardTitle>
            </CardHeader>
            <CardContent>
              {payments.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No payments yet</p>
              ) : (
                <div className="space-y-3">
                  {payments.map((payment) => (
                    <div
                      key={payment.id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div>
                        <p className="font-medium">
                          {payment.description || 'Subscription payment'}
                        </p>
                        <p className="text-sm text-gray-500">
                          {formatDate(payment.created)} • {formatCurrency(payment.amount, payment.currency)}
                          {payment.payment_method && ` • ${payment.payment_method}`}
                        </p>
                      </div>
                      <Badge variant={payment.status === 'succeeded' ? 'default' : 'secondary'}>
                        {payment.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      <Dialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Subscription</DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel your subscription?
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <label className="flex items-center gap-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="radio"
                name="cancelType"
                checked={cancelType === 'at_period_end'}
                onChange={() => setCancelType('at_period_end')}
                className="w-4 h-4"
              />
              <div>
                <p className="font-medium">Cancel at period end</p>
                <p className="text-sm text-gray-500">
                  Your subscription ends on {periodEnd && formatDate(parseInt(periodEnd))}. You&apos;ll keep access until then.
                </p>
              </div>
            </label>

            <label className="flex items-center gap-3 p-4 border border-red-200 rounded-lg cursor-pointer hover:bg-red-50">
              <input
                type="radio"
                name="cancelType"
                checked={cancelType === 'now'}
                onChange={() => setCancelType('now')}
                className="w-4 h-4"
              />
              <div>
                <p className="font-medium text-red-600">Cancel immediately</p>
                <p className="text-sm text-gray-500">
                  You&apos;ll lose access to premium features right away.
                </p>
              </div>
            </label>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCancelDialog(false)}>
              Keep Subscription
            </Button>
            <Button
              variant="destructive"
              onClick={handleCancel}
              disabled={processing === 'canceling'}
            >
              {processing === 'canceling' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                'Cancel Subscription'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
