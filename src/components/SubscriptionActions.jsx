import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Crown, UserRound } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { hasBasicAccess, hasPremiumAccess } from '@/utils/subscriptionPlan';
import { base44 } from '@/api/base44Client';

export async function openSubscriptionCheckout(plan) {
  const { checkoutUrl } = await base44.billing.createCheckout({ plan });
  if (!checkoutUrl) throw new Error('O checkout não retornou um endereço.');
  window.location.assign(checkoutUrl);
}

export default function SubscriptionActions() {
  const { user } = useAuth();
  const [pending, setPending] = useState('');
  const [error, setError] = useState('');

  async function checkout(plan) {
    setPending(plan);
    setError('');
    try {
      await openSubscriptionCheckout(plan);
    } catch (err) {
      setError(err?.message || 'Não foi possível abrir o checkout.');
      setPending('');
    }
  }

  if (!user || hasPremiumAccess(user)) return null;

  return (
    <div className="mx-auto w-full max-w-lg px-4 py-3 text-center">
      <div className={hasBasicAccess(user) ? 'grid gap-2' : 'grid grid-cols-2 gap-2'}>
        {!hasBasicAccess(user) && <button type="button" disabled={Boolean(pending)} onClick={() => checkout('basic')} className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-800 px-2 text-sm font-semibold text-white disabled:opacity-60">
          <UserRound size={16} /> {pending === 'basic' ? 'Abrindo…' : 'Assinar o Plus'}
        </button>}
        <button type="button" disabled={Boolean(pending)} onClick={() => checkout('premium')} className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-amber-800 px-2 text-sm font-semibold text-white disabled:opacity-60">
          <Crown size={16} /> {pending === 'premium' ? 'Abrindo…' : 'Assinar o Premium'}
        </button>
      </div>
      <Link to="/premium" className="mt-2 inline-block text-sm font-medium text-blue-600 underline dark:text-blue-300">Ver planos</Link>
      {error && <p role="alert" className="mt-2 text-sm text-red-700 dark:text-red-300">{error}</p>}
    </div>
  );
}
