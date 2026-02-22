import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const searchParams = request.nextUrl.searchParams;
    const type = searchParams.get('type') || 'all';

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: subscription, error: subError } = await supabase
      .from('subscriptions')
      .select('stripe_customer_id, stripe_subscription_id')
      .eq('user_id', user.id)
      .single();

    if (subError && subError.code !== 'PGRST116') {
      return NextResponse.json(
        { error: 'Failed to fetch subscription' },
        { status: 500 }
      );
    }

    if (!subscription?.stripe_customer_id) {
      return NextResponse.json({
        success: true,
        invoices: [],
        payments: [],
      });
    }

    if (!STRIPE_SECRET_KEY) {
      return NextResponse.json({
        success: true,
        invoices: [],
        payments: [],
        warning: 'Payment history not available - Stripe not configured',
      });
    }

    const stripe = require('stripe')(STRIPE_SECRET_KEY);

    const invoices: Array<{
      id: string;
      number: string;
      amount: number;
      currency: string;
      status: string;
      created: number;
      hosted_invoice_url: string | null;
      invoice_pdf: string | null;
      period_start: number;
      period_end: number;
    }> = [];

    const payments: Array<{
      id: string;
      amount: number;
      currency: string;
      status: string;
      created: number;
      receipt_url: string | null;
      description: string | null;
      payment_method: string | null;
    }> = [];

    try {
      const invoiceList = await stripe.invoices.list({
        customer: subscription.stripe_customer_id,
        limit: 20,
      });

      for (const inv of invoiceList.data) {
        invoices.push({
          id: inv.id,
          number: inv.number || '',
          amount: inv.amount_due,
          currency: inv.currency,
          status: inv.status || 'draft',
          created: inv.created,
          hosted_invoice_url: inv.hosted_invoice_url,
          invoice_pdf: inv.invoice_pdf,
          period_start: inv.period_start,
          period_end: inv.period_end,
        });
      }
    } catch (err) {
      console.warn('Failed to fetch invoices:', err);
    }

    if (type === 'all' || type === 'payments') {
      try {
        const paymentList = await stripe.charges.list({
          customer: subscription.stripe_customer_id,
          limit: 20,
        });

        for (const charge of paymentList.data) {
          payments.push({
            id: charge.id,
            amount: charge.amount,
            currency: charge.currency,
            status: charge.status || 'pending',
            created: charge.created,
            receipt_url: charge.receipt_url,
            description: charge.description,
            payment_method: charge.payment_method_details?.card?.brand || null,
          });
        }
      } catch (err) {
        console.warn('Failed to fetch payments:', err);
      }
    }

    if (type === 'invoices') {
      return NextResponse.json({
        success: true,
        invoices,
      });
    }

    if (type === 'payments') {
      return NextResponse.json({
        success: true,
        payments,
      });
    }

    return NextResponse.json({
      success: true,
      invoices,
      payments,
    });
  } catch (error) {
    console.error('Payment history error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch payment history' },
      { status: 500 }
    );
  }
}
