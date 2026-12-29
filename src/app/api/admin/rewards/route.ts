import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check admin role
    const { data: userData } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single();

    if (userData?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Fetch settings
    const { data: settings, error: settingsError } = await supabase
      .from('reward_settings')
      .select('*')
      .single();

    if (settingsError && settingsError.code !== 'PGRST116') {
      console.error('Error fetching reward settings:', settingsError);
      return NextResponse.json(
        { error: 'Failed to fetch settings' },
        { status: 500 }
      );
    }

    // Fetch stats
    const { data: accounts } = await supabase
      .from('reward_accounts')
      .select('id, current_coin_balance, total_coins_earned, total_rewards_redeemed', { count: 'exact' });

    const { data: transactions } = await supabase
      .from('reward_transactions')
      .select('coins', { count: 'exact' });

    const { data: redemptions } = await supabase
      .from('reward_redemptions')
      .select('id', { count: 'exact' });

    const totalCoinsEarned = (accounts || []).reduce(
      (sum: number, a: any) => sum + (a.total_coins_earned || 0),
      0
    );

    const stats = {
      total_accounts: accounts?.length || 0,
      total_coins_earned: totalCoinsEarned,
      total_redeemed: redemptions?.length || 0,
      orders_processed: transactions?.length || 0,
    };

    return NextResponse.json({
      settings: settings || {
        coins_per_shoe: 20,
        coins_for_reward: 100,
        cycle_days: 90,
        max_free_shoe_value: 2000,
        return_window_days: 7,
        campaign_enabled: true,
        reward_valid_days: 7,
        eligible_categories: [],
      },
      stats,
    });
  } catch (err) {
    console.error('Admin rewards GET error:', err);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check admin role
    const { data: userData } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single();

    if (userData?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();

    // Call the RPC function to update settings
    const { data, error } = await supabase.rpc('update_reward_settings', {
      p_coins_per_shoe: body.coins_per_shoe,
      p_coins_for_reward: body.coins_for_reward,
      p_cycle_days: body.cycle_days,
      p_max_free_shoe_value: body.max_free_shoe_value,
      p_return_window_days: body.return_window_days,
      p_campaign_enabled: body.campaign_enabled,
      p_eligible_categories: body.eligible_categories,
      p_reward_valid_days: body.reward_valid_days,
    });

    if (error) {
      console.error('Error updating reward settings:', error);
      return NextResponse.json(
        { error: 'Failed to save settings' },
        { status: 500 }
      );
    }

    if (!data?.success) {
      return NextResponse.json(
        { error: data?.error || 'Failed to save settings' },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Admin rewards POST error:', err);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}