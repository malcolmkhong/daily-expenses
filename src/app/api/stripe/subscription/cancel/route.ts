import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;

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
    const { action } = body;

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
      return NextResponse.json(
        { error: 'No active subscription to cancel' },
        { status: 400 }
      );
    }

    if (action === 'cancel_now') {
      await stripe.subscriptions.cancel(subscription.stripe_subscription_id);

      await supabase.from('subscriptions').update({
        status: 'canceled',
        canceled_at: new Date().toISOString(),
        cancel_at: null,
        updated_at: new Date().toISOString(),
      }).eq('user_id', user.id);

      return NextResponse.json({
        success: true,
        message: 'Subscription canceled immediately',
        plan: 'free',
      });
    }

    if (action === 'cancel_at_period_end' || action === 'reactivate') {
      const currentSub = await stripe.subscriptions.retrieve(
        subscription.stripe_subscription_id
      );

      if (action === 'reactivate') {
        if (currentSub.cancel_at_period_end) {
          await stripe.subscriptions.update(subscription.stripe_subscription_id, {
            cancel_at_period_end: false,
          });

          await supabase.from('subscriptions').update({
            cancel_at: null,
            updated_at: new Date().toISOString(),
          }).eq('user_id', user.id);

          return NextResponse.json({
            success: true,
            message: 'Subscription reactivated',
            cancel_at: null,
          });
        }
        return NextResponse.json(
          { error: 'Subscription is not set to cancel' },
          { status: 400 }
        );
      }

      const updatedSub = await stripe.subscriptions.update(
        subscription.stripe_subscription_id,
        { cancel_at_period_end: true }
      );

      await supabase.from('subscriptions').update({
        cancel_at: new Date(updatedSub.cancel_at * 1000).toISOString(),
        updated_at: new Date().toISOString(),
      }).eq('user_id', user.id);

      return NextResponse.json({
        success: true,
        message: 'Subscription will be canceled at period end',
        cancel_at: new Date(updatedSub.cancel_at * 1000).toISOString(),
        current_period_end: new Date(updatedSub.current_period_end * 1000).toISOString(),
      });
    }

    return NextResponse.json(
      { error: 'Invalid action. Use: cancel_at_period_end, cancel_now, or reactivate' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Subscription cancellation error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to process cancellation' },
      { status: 500 }
    );
  }
}
