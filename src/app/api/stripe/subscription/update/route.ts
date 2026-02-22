import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;

const PLAN_PRICES: Record<string, string> = {
  pro: process.env.STRIPE_PRICE_PRO || '',
  premium: process.env.STRIPE_PRICE_PREMIUM || '',
  business: process.env.STRIPE_PRICE_BUSINESS || '',
};

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { newPlan, action } = body;

    if (!newPlan || !action) {
      return NextResponse.json(
        { error: 'Missing required fields: newPlan, action' },
        { status: 400 }
      );
    }

    if (!STRIPE_SECRET_KEY) {
      return NextResponse.json(
        { error: 'Payment system not configured' },
        { status: 500 }
      );
    }

    const stripe = require('stripe')(STRIPE_SECRET_KEY);

    const { data: subscription, error: subError } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (subError && subError.code !== 'PGRST116') {
      return NextResponse.json(
        { error: 'Failed to fetch subscription' },
        { status: 500 }
      );
    }

    if (!subscription?.stripe_subscription_id) {
      if (action === 'upgrade' || action === 'downgrade') {
        return NextResponse.json(
          { error: 'No active subscription to update' },
          { status: 400 }
        );
      }
    }

    let checkoutUrl: string | null = null;

    if (action === 'upgrade' || action === 'downgrade') {
      let customerId = subscription?.stripe_customer_id;

      if (!customerId) {
        const customer = await stripe.customers.create({
          email: user.email,
          metadata: { user_id: user.id },
        });
        customerId = customer.id;

        await supabase.from('subscriptions').upsert({
          user_id: user.id,
          stripe_customer_id: customerId,
          plan: 'free',
          status: 'active',
        });
      }

      if (newPlan === 'free') {
        if (subscription?.stripe_subscription_id) {
          await stripe.subscriptions.cancel(subscription.stripe_subscription_id);
          await supabase.from('subscriptions').update({
            plan: 'free',
            status: 'canceled',
            updated_at: new Date().toISOString(),
          }).eq('user_id', user.id);
        }
        return NextResponse.json({
          success: true,
          message: 'Subscription canceled',
          plan: 'free',
        });
      }

      const priceId = PLAN_PRICES[newPlan];
      if (!priceId) {
        return NextResponse.json(
          { error: 'Invalid plan' },
          { status: 400 }
        );
      }

      if (subscription?.stripe_subscription_id) {
        const currentSub = await stripe.subscriptions.retrieve(
          subscription.stripe_subscription_id
        );

        if (currentSub.status === 'canceled') {
          const session = await stripe.checkout.sessions.create({
            customer: customerId,
            mode: 'subscription',
            payment_method_types: ['card'],
            line_items: [{ price: priceId, quantity: 1 }],
            success_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings/subscription?success=true`,
            cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings/subscription?canceled=true`,
            metadata: { user_id: user.id, action: 'upgrade' },
          });
          checkoutUrl = session.url;
        } else {
          const updatedSub = await stripe.subscriptions.update(
            subscription.stripe_subscription_id,
            {
              items: [{
                id: currentSub.items.data[0].id,
                price: priceId,
              }],
              proration_behavior: 'create_prorations',
            }
          );

          await supabase.from('subscriptions').update({
            plan: newPlan,
            updated_at: new Date().toISOString(),
          }).eq('user_id', user.id);

          return NextResponse.json({
            success: true,
            message: `Successfully ${action}d to ${newPlan}`,
            plan: newPlan,
            subscription: {
              id: updatedSub.id,
              status: updatedSub.status,
              current_period_end: new Date(updatedSub.current_period_end * 1000).toISOString(),
            },
          });
        }
      } else {
        const session = await stripe.checkout.sessions.create({
          customer: customerId,
          mode: 'subscription',
          payment_method_types: ['card'],
          line_items: [{ price: priceId, quantity: 1 }],
          success_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings/subscription?success=true`,
          cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings/subscription?canceled=true`,
          metadata: { user_id: user.id, action: 'upgrade' },
        });
        checkoutUrl = session.url;
      }

      if (checkoutUrl) {
        return NextResponse.json({ url: checkoutUrl });
      }
    }

    return NextResponse.json(
      { error: 'Invalid action' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Subscription update error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update subscription' },
      { status: 500 }
    );
  }
}
