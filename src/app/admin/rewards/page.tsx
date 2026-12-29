'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  Settings,
  Coins,
  Gift,
  Clock,
  Shield,
  Save,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  TrendingUp,
  Users,
  ShoppingBag,
} from 'lucide-react';

interface RewardSettings {
  coins_per_shoe: number;
  coins_for_reward: number;
  cycle_days: number;
  max_free_shoe_value: number;
  return_window_days: number;
  campaign_enabled: boolean;
  reward_valid_days: number;
  eligible_categories: string[];
}

const DEFAULT_SETTINGS: RewardSettings = {
  coins_per_shoe: 20,
  coins_for_reward: 100,
  cycle_days: 90,
  max_free_shoe_value: 2000,
  return_window_days: 7,
  campaign_enabled: true,
  reward_valid_days: 7,
  eligible_categories: [],
};

export default function RewardsAdminPage() {
  const [settings, setSettings] = useState<RewardSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [stats, setStats] = useState<any>(null);

  const fetchSettings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/rewards');
      if (!res.ok) throw new Error('Failed to fetch settings');
      const data = await res.json();
      setSettings(data.settings || DEFAULT_SETTINGS);
      setStats(data.stats || null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const saveSettings = async () => {
    setSaving(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch('/api/admin/rewards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      if (!res.ok) throw new Error('Failed to save settings');
      setSuccessMsg('Settings saved successfully!');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  if (loading) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3" />
          <div className="h-32 bg-muted rounded" />
          <div className="h-48 bg-muted rounded" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-foreground flex items-center gap-2">
            <Gift className="h-6 w-6 text-accent" />
            Zarwinto Rewards
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Configure the customer loyalty and rewards programme
          </p>
        </div>
        <button
          onClick={fetchSettings}
          disabled={loading}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-secondary rounded-lg transition-all"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Alerts */}
      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}
      {successMsg && (
        <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
          <CheckCircle className="h-4 w-4 shrink-0" />
          {successMsg}
        </div>
      )}

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={<Users className="h-4 w-4" />}
            label="Total Accounts"
            value={stats.total_accounts ?? 0}
            color="primary"
          />
          <StatCard
            icon={<Coins className="h-4 w-4" />}
            label="Coins Earned"
            value={stats.total_coins_earned ?? 0}
            color="accent"
          />
          <StatCard
            icon={<Gift className="h-4 w-4" />}
            label="Rewards Redeemed"
            value={stats.total_redeemed ?? 0}
            color="green"
          />
          <StatCard
            icon={<ShoppingBag className="h-4 w-4" />}
            label="Orders Processed"
            value={stats.orders_processed ?? 0}
            color="blue"
          />
        </div>
      )}

      {/* Campaign Toggle */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-foreground flex items-center gap-2">
              <Shield className="h-4 w-4 text-primary" />
              Campaign Status
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              {settings.campaign_enabled
                ? 'Rewards programme is active and accepting new coins'
                : 'Rewards programme is paused. No new coins will be awarded'}
            </p>
          </div>
          <button
            onClick={() =>
              setSettings((s) => ({
                ...s,
                campaign_enabled: !s.campaign_enabled,
              }))
            }
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              settings.campaign_enabled ? 'bg-green-500' : 'bg-muted'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                settings.campaign_enabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Coin Settings */}
      <div className="bg-card border border-border rounded-xl p-6 space-y-6">
        <h2 className="font-bold text-foreground flex items-center gap-2">
          <Coins className="h-4 w-4 text-primary" />
          Coin Configuration
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <NumberField
            label="Coins per Shoe"
            description="Coins awarded for each eligible shoe purchased"
            value={settings.coins_per_shoe}
            onChange={(v) => setSettings((s) => ({ ...s, coins_per_shoe: v }))}
            min={1}
            max={1000}
            suffix="coins"
          />
          <NumberField
            label="Coins for Reward"
            description="Coins required to unlock a free shoe reward"
            value={settings.coins_for_reward}
            onChange={(v) => setSettings((s) => ({ ...s, coins_for_reward: v }))}
            min={1}
            max={10000}
            suffix="coins"
          />
        </div>
      </div>

      {/* Cycle Settings */}
      <div className="bg-card border border-border rounded-xl p-6 space-y-6">
        <h2 className="font-bold text-foreground flex items-center gap-2">
          <Clock className="h-4 w-4 text-primary" />
          Cycle Configuration
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <NumberField
            label="Cycle Duration"
            description="Days before coins expire and a new cycle can begin"
            value={settings.cycle_days}
            onChange={(v) => setSettings((s) => ({ ...s, cycle_days: v }))}
            min={1}
            max={365}
            suffix="days"
          />
          <NumberField
            label="Return Window"
            description="Days after delivery before coins are awarded"
            value={settings.return_window_days}
            onChange={(v) => setSettings((s) => ({ ...s, return_window_days: v }))}
            min={0}
            max={60}
            suffix="days"
          />
        </div>
      </div>

      {/* Reward Settings */}
      <div className="bg-card border border-border rounded-xl p-6 space-y-6">
        <h2 className="font-bold text-foreground flex items-center gap-2">
          <Gift className="h-4 w-4 text-primary" />
          Reward Configuration
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <NumberField
            label="Max Free Shoe Value"
            description="Maximum product price eligible for free reward"
            value={settings.max_free_shoe_value}
            onChange={(v) => setSettings((s) => ({ ...s, max_free_shoe_value: v }))}
            min={100}
            max={50000}
            suffix="\u{20B9}"
          />
          <NumberField
            label="Reward Valid Days"
            description="Days a redeemed reward code remains valid"
            value={settings.reward_valid_days}
            onChange={(v) => setSettings((s) => ({ ...s, reward_valid_days: v }))}
            min={1}
            max={90}
            suffix="days"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-foreground mb-2">
            Eligible Categories
          </label>
          <p className="text-xs text-muted-foreground mb-2">
            Leave empty to allow all shoe categories. Otherwise, enter category slugs separated by commas.
          </p>
          <input
            type="text"
            value={settings.eligible_categories.join(', ')}
            onChange={(e) =>
              setSettings((s) => ({
                ...s,
                eligible_categories: e.target.value
                  .split(',')
                  .map((c) => c.trim())
                  .filter((c) => c.length > 0),
              }))
            }
            placeholder="sneakers, casual, boots"
            className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={saveSettings}
          disabled={saving}
          className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-lg font-bold text-sm hover:bg-primary-dark transition-colors disabled:opacity-50"
        >
          {saving ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
}) {
  const colorClasses: Record<string, string> = {
    primary: 'bg-primary/10 text-primary',
    accent: 'bg-accent/10 text-accent',
    green: 'bg-green-100 text-green-700',
    blue: 'bg-blue-100 text-blue-700',
  };

  return (
    <div className="bg-card border border-border rounded-xl p-4">
      <div
        className={`inline-flex items-center justify-center w-8 h-8 rounded-lg ${
          colorClasses[color] || colorClasses.primary
        }`}
      >
        {icon}
      </div>
      <p className="text-2xl font-black mt-2">{value.toLocaleString()}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

function NumberField({
  label,
  description,
  value,
  onChange,
  min,
  max,
  suffix,
}: {
  label: string;
  description: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  suffix?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-semibold text-foreground mb-1">
        {label}
      </label>
      <p className="text-xs text-muted-foreground mb-2">{description}</p>
      <div className="relative">
        <input
          type="number"
          value={value}
          onChange={(e) => {
            const val = parseInt(e.target.value) || min;
            onChange(Math.max(min, Math.min(max, val)));
          }}
          min={min}
          max={max}
          className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent"
        />
        {suffix && (
          <span className="absolute right-3 top-2.5 text-xs text-muted-foreground">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}