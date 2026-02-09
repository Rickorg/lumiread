'use client';

import { ChevronLeft, Crown, Check, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { AppSettings } from '@/lib/settings-store';

interface SubscriptionScreenProps {
  settings: AppSettings;
  onBack: () => void;
}

const PLANS = [
  {
    id: 'basic',
    name: 'Basic plan',
    price: 'Free',
    features: [
      '5 books per month',
      '1 voice option',
      'Standard TTS quality',
      'Basic AI features',
    ],
  },
  {
    id: 'pro',
    name: 'Pro plan',
    price: '$9.99/mo',
    popular: true,
    features: [
      'Unlimited books',
      '15+ voice options',
      'HD audio quality',
      'Advanced AI features',
      'Offline mode',
      'No ads',
    ],
  },
  {
    id: 'premium',
    name: 'Premium plan',
    price: '$19.99/mo',
    features: [
      'Everything in Pro',
      'Custom voice cloning',
      'Priority support',
      'Early access features',
      'Family sharing (5 users)',
    ],
  },
];

export function SubscriptionScreen({ settings, onBack }: SubscriptionScreenProps) {
  const currentPlan = PLANS.find(p => p.name === settings.subscription) || PLANS[0];

  return (
    <div className="flex-1 bg-zinc-50 dark:bg-zinc-950 overflow-y-auto">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center px-4 py-3">
          <button
            onClick={onBack}
            className="p-2 -ml-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-semibold flex-1 text-center pr-10">Subscription</h1>
        </div>
      </header>

      <div className="px-4 py-6 space-y-6">
        {/* Current Plan Header */}
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
            <Crown className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-xl font-bold">Your Current Plan</h2>
          <p className="text-zinc-500">{currentPlan.name}</p>
        </div>

        {/* Plans */}
        <div className="space-y-4">
          {PLANS.map((plan) => (
            <div
              key={plan.id}
              className={cn(
                "bg-white dark:bg-zinc-900 rounded-2xl border-2 overflow-hidden relative",
                plan.name === settings.subscription
                  ? "border-emerald-500"
                  : "border-zinc-200 dark:border-zinc-800"
              )}
            >
              {plan.popular && (
                <div className="absolute top-0 right-0 bg-emerald-500 text-white text-xs font-bold px-3 py-1 rounded-bl-xl">
                  POPULAR
                </div>
              )}

              <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-semibold">{plan.name}</h3>
                    <p className="text-lg font-bold text-emerald-600">{plan.price}</p>
                  </div>
                  {plan.name === settings.subscription && (
                    <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center">
                      <Check className="w-5 h-5 text-white" />
                    </div>
                  )}
                </div>

                <ul className="space-y-2">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-center gap-2 text-sm">
                      <Sparkles className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                      <span className="text-zinc-600 dark:text-zinc-400">{feature}</span>
                    </li>
                  ))}
                </ul>

                {plan.name !== settings.subscription && (
                  <Button
                    className={cn(
                      "w-full mt-4",
                      plan.popular
                        ? "bg-emerald-500 hover:bg-emerald-600"
                        : "bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:text-zinc-900"
                    )}
                  >
                    {plan.price === 'Free' ? 'Downgrade' : 'Upgrade'}
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Coming Soon Notice */}
        <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-4 text-center">
          <p className="text-sm text-amber-700 dark:text-amber-400">
            Subscription management coming soon. Contact support for plan changes.
          </p>
        </div>
      </div>
    </div>
  );
}
