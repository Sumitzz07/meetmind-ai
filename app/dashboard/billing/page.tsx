'use client';

import { Header } from '@/components/layout/header';
import { CheckCircle2, Zap, Building2, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

const plans = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    features: [
      '5 meetings/month',
      'Basic AI analysis',
      '1 team member',
      'Email support',
    ],
    current: true,
    color: 'border-border',
  },
  {
    name: 'Pro',
    price: '$29',
    period: '/month',
    features: [
      'Unlimited meetings',
      'Advanced multi-agent AI',
      '5 team members',
      'Priority support',
      'Custom templates',
      'API access',
      'Export to CSV/Notion',
    ],
    current: false,
    popular: true,
    color: 'border-indigo-500',
  },
  {
    name: 'Team',
    price: '$79',
    period: '/month',
    features: [
      'Everything in Pro',
      'Unlimited team members',
      'Admin dashboard',
      'SSO / SAML',
      'Custom AI training',
      'Dedicated support',
      'SLA guarantee',
      'Audit logs',
    ],
    current: false,
    color: 'border-border',
  },
];

export default function BillingPage() {
  return (
    <>
      <Header title="Billing" />
      <main className="flex-1 p-6">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">Billing & Plans</h1>
          <p className="text-muted-foreground mt-1">Manage your subscription and billing</p>
        </div>

        {/* Current plan indicator */}
        <div className="bg-card rounded-2xl border border-border p-6 mb-8 flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Current Plan</p>
            <p className="text-xl font-bold text-foreground">Free Plan</p>
            <p className="text-sm text-muted-foreground mt-1">3 of 5 meetings used this month</p>
          </div>
          <div className="w-24 h-2 rounded-full bg-muted overflow-hidden">
            <div className="w-3/5 h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-600" />
          </div>
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan, i) => (
            <div
              key={i}
              className={cn(
                'relative rounded-2xl border-2 p-6 transition-all',
                plan.color,
                plan.popular && 'shadow-xl shadow-indigo-500/10'
              )}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-xs font-medium">
                  Most Popular
                </div>
              )}

              <div className="mb-6">
                <h3 className="text-lg font-semibold text-foreground">{plan.name}</h3>
                <div className="flex items-baseline gap-1 mt-2">
                  <span className="text-4xl font-bold text-foreground">{plan.price}</span>
                  <span className="text-muted-foreground">{plan.period}</span>
                </div>
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, j) => (
                  <li key={j} className="flex items-center gap-2 text-sm text-foreground">
                    <CheckCircle2 className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>

              <button
                className={cn(
                  'w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all',
                  plan.current
                    ? 'bg-muted text-muted-foreground cursor-default'
                    : plan.popular
                      ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:from-indigo-600 hover:to-purple-700 shadow-lg shadow-indigo-500/20'
                      : 'border border-border text-foreground hover:bg-muted'
                )}
                disabled={plan.current}
              >
                {plan.current ? 'Current Plan' : (
                  <>Upgrade to {plan.name} <ArrowRight className="w-4 h-4" /></>
                )}
              </button>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
