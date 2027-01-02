import { TOOLS_CATALOG, type PlanTier } from './tools-catalog';

export function verifiedPlan(value: unknown): Exclude<PlanTier, 'essential'> {
  return value === 'professional' || value === 'expert' ? value : 'free';
}

export function permits(plan: PlanTier, required: PlanTier): boolean {
  return (required === 'essential' && ['essential','professional'].includes(plan)) || required === 'free' || plan === 'expert' ||
    (plan === 'professional' && required === 'professional');
}

export const sectionPlans: Record<string, PlanTier> = {
  dashboard: 'free', personal: 'free', retirement: 'free', savings: 'free',
  cashflow: 'free', session: 'free', 'emergency-info': 'free', demos: 'free',
  'advanced-expenses': 'professional', tax: 'professional', simulator: 'professional',
  reports: 'professional', cpp: 'professional', 'combined-pension': 'professional',
  'premium-features': 'expert',
};

const routes = new Map<string, { plan: PlanTier; english: boolean }>();
for (const tool of TOOLS_CATALOG) {
  routes.set(tool.routeEn, { plan: tool.plan, english: true });
  routes.set(tool.routeFr, { plan: tool.plan, english: false });
}

// Additional direct URLs for modules outside the catalog (see PLAN_CONFIG).
for (const [fr, en] of [
  ['/module-rregop', '/rregop-module'], ['/module-srg', '/srg-module'],
  ['/analyse-rrq-cpp', '/rrq-cpp-analysis'], ['/analyse-oas-gis', '/oas-gis-analysis'],
  ['/optimisation-fiscale', '/tax-optimization'], ['/module-ccq', '/ccq-module'],
]) {
  routes.set(fr, { plan: 'professional', english: false });
  routes.set(en, { plan: 'professional', english: true });
}
routes.set('/educateur-biais-comportementaux', { plan: 'professional', english: false });
routes.set('/optimisation-immobiliere', { plan: 'expert', english: false });
routes.set('/real-estate-optimization', { plan: 'expert', english: true });

export function toolRoute(pathname: string) {
  return routes.get(pathname.toLowerCase().replace(/\/+$/, ''));
}
