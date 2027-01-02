import './calculatorPages.css';
import React from 'react';
import { Route, Navigate } from 'react-router-dom';
import { LocalizedRoute } from './LocalizedRoute';

import { TOOLS_CATALOG } from '@/config/tools-catalog';
import { CalculatorLanguage } from '../features/retirement/translations/calculatorCopy';
import { PlanModule } from './ToolAccess';

const FerrOptimization = React.lazy(() => import('../components/ui/FERROptimizationModule'));
const MultiSourceTax = React.lazy(() => import('../components/ui/MultiSourceTaxOptimizationModule'));

// Pages / Components (lazy to preserve chunking as in App.tsx)
const PlanificationSuccessorale = React.lazy(() => import('../pages/PlanificationSuccessorale'));
const EstatePlanning = React.lazy(() => import('../pages/EstatePlanning'));
const PlanificationDepenses = React.lazy(() => import('../pages/PlanificationDepenses'));
const LiveBudget = React.lazy(() => import('../pages/LiveBudget'));
const AssistantFinancier = React.lazy(() => import('../pages/AssistantFinancier'));
const FinancialAssistantEn = React.lazy(() => import('../pages/FinancialAssistant'));
const SeniorsGuidedExperience = React.lazy(() => import('../components/SeniorsGuidedExperience'));
const SimpleAssumptionsPage = React.lazy(() => import('../pages/SimpleAssumptionsPage'));

const DynamicWithdrawalPlanningModule = React.lazy(
  () => import('../components/ui/DynamicWithdrawalPlanningModule')
);
const WithdrawalSequence = React.lazy(() => import('../components/ui/WithdrawalSequenceModule'));
const ReturnCalculator = React.lazy(() => import('../components/ui/ReturnCalculator'));
const CELIAPP = React.lazy(() => import('../components/ui/CELIAPPModule').then(m => ({ default: m.CELIAPPModule })));
const RVDAA = React.lazy(() => import('../components/ui/RVDAAModule'));
const Consolidation = React.lazy(() => import('../components/ui/FinancialConsolidationModule'));
const Healthcare = React.lazy(() => import('../components/ui/HealthcareCostPlanningModule'));
const Timing = React.lazy(() => import('../components/ui/CPPTimingOptimizationModule'));
const Longevity = React.lazy(() => import('../components/ui/FinancialLongevityPlanningModule'));
const Meltdown = React.lazy(() => import('../components/ui/RRSPMeltdownStrategiesModule'));

const calculators: Record<string, (fr: boolean) => React.ReactElement> = {
  'withdrawal-sequence': () => <WithdrawalSequence />,
  'ferr-optimization': () => <PlanModule component={FerrOptimization} />,
  'multi-source-tax-optimization': () => <MultiSourceTax />,
  'advanced-performance-calculator': fr => <ReturnCalculator isFrench={fr} />,
  celiapp: () => <PlanModule component={CELIAPP} />,
  rvdaa: () => <PlanModule component={RVDAA} />,
  'financial-consolidation': () => <Consolidation />,
  'healthcare-costs': () => <Healthcare />,
  'cpp-timing': () => <Timing />,
  'longevity-planning': () => <Longevity />,
  'dynamic-withdrawal': () => <DynamicWithdrawalPlanningModule />,
  'rrsp-meltdown': () => <Meltdown />,
};

const toolRoutes = TOOLS_CATALOG.flatMap(({ id, routeFr, routeEn }) => {
  const render = calculators[id];
  if (!render) return [];
  return Array.from(new Set([routeFr, routeEn]), path => ({
    path,
    element: (
      <CalculatorLanguage.Provider value={path === routeEn ? 'en' : 'fr'}>
        <div lang={path === routeEn ? 'en' : 'fr'} className="mpr-calculator-page">
          {render(path === routeFr)}
        </div>
      </CalculatorLanguage.Provider>
    ),
  }));
});
export const calculatorPaths = new Set(toolRoutes.map(r => r.path));

const ApplyWithdrawalOrder = React.lazy(() => import('../pages/ApplyWithdrawalOrder'));
const RetirementWithdrawalComparison = React.lazy(() =>
  import('../features/retirement/components/RetirementWithdrawalComparison').then((m) => ({
    default: m.RetirementWithdrawalComparison
  }))
);
const ApplyNotification = React.lazy(() => import('../pages/ApplyNotification'));
const NotificationsPage = React.lazy(() => import('../pages/NotificationsPage'));

const RealEstateOptimizationSection = React.lazy(() =>
  import('../features/retirement/components/RealEstateOptimizationSection').then((m) => ({
    default: m.RealEstateOptimizationSection
  }))
);
const ImmobilierPage = React.lazy(() => import('../pages/ImmobilierPage'));
const RealEstatePageEn = React.lazy(() => import('../pages/RealEstatePage'));

const MonteCarloSimulator = React.lazy(() =>
  import('../features/retirement/components/optimization/MonteCarloSimulator').then((m) => ({
    default: m.MonteCarloSimulator
  }))
);
const RRQQuickCompare = React.lazy(() =>
  import('../features/retirement/components/RRQQuickCompare').then((m) => ({
    default: m.default
  }))
);
const RRQDelaySimulator = React.lazy(() =>
  import('../features/retirement/components/RRQDelaySimulator').then((m) => ({
    default: m.default
  }))
);
const SensitivityAnalysis = React.lazy(() =>
  import('../features/retirement/components/SensitivityAnalysis').then((m) => ({
    default: m.SensitivityAnalysis
  }))
);
const ScenarioComparison = React.lazy(() =>
  import('../features/retirement/components/ScenarioComparison').then((m) => ({
    default: m.ScenarioComparison
  }))
);

const TaxOptimizationDashboard = React.lazy(() =>
  import('../features/retirement/components/TaxOptimizationDashboard').then((m) => ({
    default: m.TaxOptimizationDashboard
  }))
);
const UltimatePlanningDashboard = React.lazy(() =>
  import('../features/retirement/components/UltimatePlanningDashboard').then((m) => ({
    default: m.UltimatePlanningDashboard
  }))
);

const ExpensesPage = React.lazy(() => import('../pages/ExpensesPage'));

/**
 * RetirementRoutes
 * Regroupe les routes fonctionnelles du domaine retraite/budget/notifications.
 * Aucune logique métier modifiée (extraction pure depuis App.tsx).
 */
export function RetirementRoutes() {
  return (
    <>
      {toolRoutes.map(({ path, element }) => <Route key={path} path={path} element={element} />)}
      {/* Urgence — redirige vers la trousse PDF */}
      <Route path="/planification-urgence" element={<Navigate to="/trousse" replace />} />
      <Route path="/emergency-planning" element={<Navigate to="/kit" replace />} />

      {/* Successorale (FR) / Estate planning (EN) — composants distincts */}
      <Route path="/planification-successorale" element={<PlanificationSuccessorale />} />
      <Route path="/succession-planning" element={<EstatePlanning />} />

      {/* Dépenses planification (FR/EN) — composants distincts */}
      <Route path="/planification-depenses" element={<LiveBudget en={false} />} />
      <Route path="/expense-planning" element={<LiveBudget en />} />
      <Route path="/planification-depenses/scenarios" element={<PlanificationDepenses />} />

      {/* Assistants (FR/EN) — composants distincts */}
      <Route path="/assistant-financier" element={<AssistantFinancier />} />
      <Route path="/financial-assistant" element={<FinancialAssistantEn />} />

      {/* Expérience guidée (même composant) */}
      {LocalizedRoute({ fr: "/experience-guidee", en: "/guided-experience", component: SeniorsGuidedExperience })}

      {/* Hypothèses de calcul */}
      {LocalizedRoute({ fr: "/hypotheses", en: "/assumptions", component: SimpleAssumptionsPage })}
      {LocalizedRoute({ fr: "/hypotheses-calcul", en: "/calculation-assumptions", component: SimpleAssumptionsPage })}

      {/* Retraits */}
      {LocalizedRoute({ fr: "/retraits/apply", en: "/withdrawals/apply", component: ApplyWithdrawalOrder })}
      {LocalizedRoute({ fr: "/comparateur-retraits", en: "/withdrawal-comparison", component: RetirementWithdrawalComparison })}

      {/* Notifications */}
      <Route path="/notifications/apply" element={<ApplyNotification />} />
      {LocalizedRoute({ fr: "/rappels", en: "/notifications", component: NotificationsPage })}

      {/* Optimisation immobilière */}
      {LocalizedRoute({
        fr: "/optimisation-immobiliere",
        en: "/real-estate-optimization",
        component: RealEstateOptimizationSection,
        elementProps: { userPlan: "professional" }
      })}

      {/* Immobilier (pages distinctes FR/EN) */}
      <Route path="/immobilier" element={<ImmobilierPage />} />
      <Route path="/real-estate" element={<RealEstatePageEn />} />

      {/* Simulations */}
      {LocalizedRoute({ fr: "/simulateur-monte-carlo", en: "/monte-carlo-simulator", component: MonteCarloSimulator })}
      <Route path="/en/qpp-comparison" element={<RRQQuickCompare />} />
      <Route path="/en/qpp-delay" element={<RRQDelaySimulator />} />
      <Route path="/rrq-quick-compare" element={<RRQQuickCompare />} />
      <Route path="/rrq-delay-simulator" element={<RRQDelaySimulator />} />
      {LocalizedRoute({ fr: "/analyse-sensibilite", en: "/sensitivity-analysis", component: SensitivityAnalysis })}
      {LocalizedRoute({ fr: "/comparaison-scenarios", en: "/scenario-comparison", component: ScenarioComparison })}

      {/* Optimisation fiscale / Planification expert */}
      {LocalizedRoute({ fr: "/optimisation-fiscale", en: "/tax-optimization", component: TaxOptimizationDashboard })}
      {LocalizedRoute({ fr: "/planification-expert", en: "/expert-planning", component: UltimatePlanningDashboard })}

      {/* Dépenses (Budget - accès direct) */}
      {LocalizedRoute({ fr: "/depenses", en: "/expenses", component: ExpensesPage })}
    </>
  );
}
