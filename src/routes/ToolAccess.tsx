import React from 'react';
import { Link, useLocation, useMatch } from 'react-router-dom';
import { permits, toolRoute } from '@/config/planAccess';
import { useAuth } from '@/hooks/useAuth';
import type { SubscriptionPlan } from '@/types/subscription';

export function PlanModule({ component: Component }: {
  component: React.ComponentType<{ userPlan: SubscriptionPlan }>;
}) {
  const { user } = useAuth();
  return <Component userPlan={user?.plan ?? 'free'} />;
}

export function ToolAccess({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const { pathname } = useLocation();
  const match = useMatch('*');
  const route = toolRoute(match?.pathname ?? pathname);
  if (!route || route.plan === 'free') return <>{children}</>;
  const en = route.english;
  if (loading) return <p role="status">{en ? 'Checking access…' : 'Vérification de l’accès…'}</p>;
  if (permits(user?.toolPlan ?? user?.plan ?? 'free', route.plan)) return <>{children}</>;
  const tier = route.plan === 'expert' ? 'Expert' : route.plan === 'essential' ? (en ? 'Essential' : 'Essentiel') : 'Plus';
  return (
    <section className="mpr-result-card mx-auto max-w-2xl p-6 text-[18px]" aria-labelledby="access-title">
      <h1 id="access-title" className="h3">{en ? 'Plan required' : 'Forfait requis'}</h1>
      <p className="my-4">{en ? `This tool requires the ${tier} plan.` : `Cet outil nécessite le forfait ${tier}.`}</p>
      <Link className="block underline mb-4" to={en?'/en/pricing':'/tarifs'}>{en?'Compare plans':'Comparer les forfaits'}</Link>
      <Link className="senior-btn senior-btn-primary inline-flex min-h-[48px] items-center underline" to={en ? '/tools' : '/outils'}>
        {en ? 'View tools' : 'Voir les outils'}
      </Link>
    </section>
  );
}
