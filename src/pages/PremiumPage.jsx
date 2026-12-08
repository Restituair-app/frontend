import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, BarChart3, Check, Coins, Database, FileSpreadsheet, FileText, Headphones,
  Layers, Search, Signature, Wallet, WandSparkles,
} from 'lucide-react';

import { appLogo } from '@/brandAssets';
import { base44 } from '@/api/base44Client';
import { openSubscriptionCheckout } from '@/components/SubscriptionActions';

const plans = [
  {
    id: 'free', name: 'Gratuito', label: 'Gratuito', eyebrow: 'Comece grátis', price: 'R$ 0',
    description: 'Organize suas despesas e descubra seu potencial de restituição.',
    benefits: ['Cadastro ilimitado de notas', 'Classificação por IA', 'Armazenamento por 1 ano', 'Estimativa de restituição'],
    action: 'Começar grátis', accent: 'text-neutral-950', tint: 'bg-neutral-100', button: 'border-neutral-200 hover:bg-neutral-50',
  },
  {
    id: 'basic', name: 'Restitua Plus', label: 'Plus', eyebrow: 'Mais controle', price: 'R$ 9,90',
    description: 'Prepare seu Imposto de Renda com mais tranquilidade.',
    includes: 'Tudo do Gratuito, mais:',
    benefits: ['Armazenamento por 5 anos', 'Relatórios em PDF e Excel', 'Download de comprovantes e notas fiscais', 'Solicitação de antecipação da restituição'],
    action: 'Quero ser Plus', accent: 'text-emerald-700', tint: 'bg-emerald-100', button: 'border-transparent bg-emerald-700 text-white hover:bg-emerald-800',
  },
  {
    id: 'premium', name: 'Restitua Premium', label: 'Premium', eyebrow: 'Proteção completa', price: 'R$ 29,90',
    description: 'Mais segurança para aproveitar suas deduções fiscais.',
    includes: 'Tudo do Plus, mais:',
    benefits: ['Auditoria trimestral de despesas', 'Identificação de inconsistências', 'Modelos de requerimentos', 'Suporte prioritário'],
    action: 'Quero ser Premium', accent: 'text-amber-700', tint: 'bg-orange-100', button: 'border-transparent bg-amber-700 text-white hover:bg-amber-800',
  },
];

const rows = [
  [FileText, 'Notas fiscais ilimitadas', true, true, true],
  [WandSparkles, 'Classificação por IA', true, true, true],
  [Coins, 'Estimativa de restituição', true, true, true],
  [Database, 'Armazenamento', '1 ano', '5 anos', '5 anos'],
  [BarChart3, 'Relatório financeiro completo', false, true, true],
  [FileText, 'Informe de restituição em PDF', false, true, true],
  [FileSpreadsheet, 'Informe de restituição em Excel', false, true, true],
  [Layers, 'Download em lote de notas', false, true, true],
  [Wallet, 'Solicitação de antecipação de restituição', false, true, true],
  [Search, 'Auditoria trimestral', false, false, true],
  [Signature, 'Modelos de requerimentos', false, false, true],
  [Headphones, 'Suporte prioritário', false, false, true],
];

function PlanCard({ plan, pending, onCheckout }) {
  const actionClass = `mt-6 flex min-h-11 w-full items-center justify-center rounded-xl border px-3 text-sm font-semibold ${plan.button}`;

  return (
    <article className="flex h-full flex-col rounded-2xl border border-neutral-200 bg-white p-4">
      <p className="text-xs font-medium uppercase text-neutral-600">{plan.eyebrow}</p>
      <h2 className={`mt-3 text-lg font-semibold leading-tight ${plan.accent}`}>{plan.name}</h2>
      <p className="mt-3 text-2xl font-semibold leading-none">
        {plan.price} <span className="text-xs font-normal text-neutral-700">/mês</span>
      </p>
      <p className="mt-3 text-sm leading-5 text-neutral-800 sm:min-h-[3.75rem]">{plan.description}</p>
      <div className="mt-4 flex-1 border-t border-neutral-100 pt-4">
        {plan.includes && <p className="mb-2 text-sm font-semibold">{plan.includes}</p>}
        <ul className="space-y-2.5 text-sm leading-5">
          {plan.benefits.map(benefit => (
            <li className="flex items-start gap-2" key={benefit}>
              <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              {benefit}
            </li>
          ))}
        </ul>
      </div>
      {plan.id === 'free' ? (
        <Link to="/Login" className={actionClass}>{plan.action}</Link>
      ) : (
        <button type="button" className={`${actionClass} disabled:opacity-60`} disabled={Boolean(pending)} onClick={() => onCheckout(plan.id)}>
          {pending === plan.id ? 'Abrindo…' : plan.action}
        </button>
      )}
    </article>
  );
}

function PlanComparison() {
  return (
    <div className="mt-5 overflow-x-auto rounded-xl border border-neutral-200" tabIndex={0} role="region" aria-label="Comparativo de planos">
      <table className="w-full min-w-[32rem] table-fixed text-sm">
        <colgroup><col className="w-[46%]" /><col /><col /><col /></colgroup>
        <thead>
          <tr className="border-b border-neutral-200">
            <th scope="col" className="px-4 py-2.5 text-left">Funcionalidade</th>
            {plans.map(plan => (
              <th scope="col" key={plan.id} className={`border-l border-neutral-200 px-2 py-2.5 ${plan.accent} ${plan.tint}`}>{plan.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([Icon, label, ...values]) => (
            <tr key={label} className="border-b border-neutral-200">
              <th scope="row" className="px-4 py-1.5 text-left font-normal">
                <span className="flex items-center gap-3"><Icon aria-hidden="true" className="h-4 w-4 shrink-0" />{label}</span>
              </th>
              {values.map((value, index) => (
                <td key={plans[index].id} className="border-l border-neutral-200 px-2 py-1.5 text-center">
                  {value === true ? <Check role="img" aria-label="Incluído" className="mx-auto h-4 w-4 text-emerald-700" /> : value || <span aria-label="Indisponível">—</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" className="p-1 text-left"><span className="block rounded-lg bg-neutral-100 px-3 py-2">Mensalidade</span></th>
            {plans.map(plan => (
              <td key={plan.id} className="border-l border-neutral-200 p-1 text-center font-semibold">
                <span className={`block rounded-lg px-1 py-2 ${plan.tint} ${plan.accent}`}>{plan.price}</span>
              </td>
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

export default function PremiumPage() {
  const [pending, setPending] = useState('');
  const [error, setError] = useState('');

  async function checkout(plan) {
    setPending(plan);
    setError('');
    try {
      await openSubscriptionCheckout(plan);
    } catch (err) {
      if (err?.status === 401) {
        base44.auth.redirectToLogin(`${window.location.origin}/premium`);
        return;
      }
      setError(err?.message || 'Não foi possível iniciar a assinatura.');
      setPending('');
    }
  }

  return (
    <div className="min-h-screen bg-white text-neutral-950">
      <header className="border-b border-white/10 bg-slate-950">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <Link to="/" aria-label="Restitua">
            <img src={appLogo} alt="Restitua" className="h-11 w-auto object-contain" />
          </Link>
          <Link to="/dashboard" className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm font-semibold text-slate-100 hover:bg-white/10">
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Voltar ao app
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-6 sm:py-10">
        <h1 className="sr-only">Planos Restitua</h1>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {plans.map(plan => <PlanCard key={plan.id} plan={plan} pending={pending} onCheckout={checkout} />)}
        </div>
        {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
        <PlanComparison />
      </main>
    </div>
  );
}
