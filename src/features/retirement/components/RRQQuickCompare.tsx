import { ageInMonths, estimateRRQ } from '../services/PensionTiming';
// src/features/retirement/components/RRQQuickCompare.tsx
import React, { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { useRetirementData } from '@/features/retirement/hooks/useRetirementData';
import { useLanguage } from '@/features/retirement/hooks/useLanguage';
import { Info, Flag, TrendingUp, AlertTriangle } from 'lucide-react';
import { formatCurrencyOQLF } from '@/utils/localeFormat';

// Simple EN-CA currency formatter
const formatCurrencyEN = (value: number) =>
  new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 2 }).format(
    isFinite(value) ? value : 0
  );

function calcAge(dateISO?: string) {
  return ageInMonths(dateISO)/12;
}

function estimateAtAgeFromKnown(currentAge: number, knownMonthlyAtCurrent: number, targetAge: number) {
  return estimateRRQ(currentAge, knownMonthlyAtCurrent, targetAge);
}

export default function RRQQuickCompare() {
  const { userData } = useRetirementData();
  const { language } = useLanguage();
  const isFrench = window.location.pathname.startsWith('/en/qpp-') ? false : window.location.pathname.startsWith('/rrq-') || language === 'fr';

  const age1 = useMemo(() => calcAge(userData?.personal?.naissance1), [userData?.personal?.naissance1]);
  const age2 = useMemo(() => calcAge(userData?.personal?.naissance2), [userData?.personal?.naissance2]);

  const now1 = userData?.retirement?.rrqMontantActuel1 ?? 0; // monthly
  const now2 = userData?.retirement?.rrqMontantActuel2 ?? 0;
  const nowTotal = now1 + now2;

  // Prefer provided 70 amounts if present, else estimate
  const at70_1 = userData?.retirement?.rrqMontant70_1 || estimateAtAgeFromKnown(age1, now1, 70);
  const at70_2 = userData?.retirement?.rrqMontant70_2 || estimateAtAgeFromKnown(age2, now2, 70);
  const at70 = at70_1 + at70_2;

  // 72 estimation (project spec includes 72)
  const at72_1 = estimateAtAgeFromKnown(age1, now1, 72);
  const at72_2 = estimateAtAgeFromKnown(age2, now2, 72);
  const at72 = at72_1 + at72_2;

  // Simple break-even (years) based on monthly differences (educational)
  const delta70 = at70 - nowTotal;
  const delta72 = at72 - nowTotal;
  // Different start dates do not imply one household break-even date.
  const comparable = !now1 || !now2 || age1 === age2;
  const age = now1 ? age1 : age2;
  const years = (target:number, delta:number) => comparable && delta>0 && age<target
    ? Math.ceil(nowTotal * Math.round((target-age)*12) / (delta*12)) : null;
  const beYears70 = years(70,delta70);
  const beYears72 = years(72,delta72);

  const fmt = (v: number) => (isFrench ? formatCurrencyOQLF(v) : formatCurrencyEN(v));

  if (![now1, now2].every(n => Number.isFinite(n) && n >= 0 && Number.isSafeInteger(Math.round(n * 100)))) {
    return <p className="text-lg" role="alert">{isFrench
      ? 'Vérifiez les montants mensuels du RRQ avant la comparaison.'
      : 'Check the monthly QPP amounts before comparing.'}</p>;
  }
  if ((now1 > 0 && age1 < 60) || (now2 > 0 && age2 < 60)) {
    return <p className="text-lg" role="status">{isFrench
      ? 'Pour comparer les rentes, vérifiez la date de naissance de chaque personne. La comparaison commence à 60 ans.'
      : 'Check each person’s date of birth. Comparisons start at age 60.'}</p>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Flag className="w-5 h-5 text-blue-600" />
            {isFrench ? 'Rente du RRQ à 70 ou 72 ans' : 'QPP pension at 70 or 72'}
          </CardTitle>
          <CardDescription className="text-base">
            {isFrench
              ? 'Estimation du RRQ sans indexation. Avant 65 ans, le calcul suppose une réduction de 0,6 % par mois. Votre taux réel peut être inférieur. Après 65 ans, la hausse cesse à 72 ans.'
              : 'QPP estimate without indexation. Before age 65, this assumes a monthly reduction of 0.6%. Your actual reduction may be smaller. Increases stop at age 72.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid md:grid-cols-3 gap-4">
          <div className="p-4 border rounded-lg bg-white">
            <div className="text-base text-gray-600">{isFrench ? 'Commencer maintenant' : 'Start now'}</div>
            <div className="text-2xl font-bold text-blue-700">{fmt(nowTotal)}</div>
            <Badge variant="outline" className="mt-2">
              {isFrench ? 'Mensuel (ménage)' : 'Monthly (household)'}
            </Badge>
          </div>

          <div className="p-4 border rounded-lg bg-white">
            <div className="text-base text-gray-600">{isFrench ? 'À 70 ans' : 'At age 70'}</div>
            <div className="text-2xl font-bold text-emerald-700">{fmt(at70)}</div>
            <div className="text-base text-gray-600 mt-1">
              {isFrench ? 'Différence vs maintenant' : 'Difference vs now'} :{' '}
              <span className={delta70 >= 0 ? 'text-emerald-700 font-semibold' : 'text-red-700 font-semibold'}>
                {fmt(delta70)}
              </span>
            </div>
            {beYears70 !== null && beYears70 !== Infinity && (
              <div className="text-base text-gray-600">
                {isFrench ? 'Années seuil de rentabilité' : 'Break-even years'} :{' '}
                <span className="font-semibold">{beYears70}</span>
              </div>
            )}
          </div>

          <div className="p-4 border rounded-lg bg-white">
            <div className="text-base text-gray-600">{isFrench ? 'À 72 ans' : 'At age 72'}</div>
            <div className="text-2xl font-bold text-emerald-700">{fmt(at72)}</div>
            <div className="text-base text-gray-600 mt-1">
              {isFrench ? 'Différence vs maintenant' : 'Difference vs now'} :{' '}
              <span className={delta72 >= 0 ? 'text-emerald-700 font-semibold' : 'text-red-700 font-semibold'}>
                {fmt(delta72)}
              </span>
            </div>
            {beYears72 !== null && beYears72 !== Infinity && (
              <div className="text-base text-gray-600">
                {isFrench ? 'Années seuil de rentabilité' : 'Break-even years'} :{' '}
                <span className="font-semibold">{beYears72}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Alert className="border-blue-200 bg-blue-50">
        <Info className="h-4 w-4 text-blue-600" />
        <AlertDescription className="text-blue-800">
          {isFrench
            ? 'Vérifiez vos montants dans votre relevé de participation de Retraite Québec avant de prendre une décision.'
              : 'Check your Retraite Québec statement of participation before making a decision.'}
        </AlertDescription>
      </Alert>

      {nowTotal === 0 && (
        <Alert className="border-amber-200 bg-amber-50">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          <AlertDescription className="text-amber-800">
            {isFrench
              ? 'Aucun montant du RRQ courant détecté. Ajoutez vos montants pour une comparaison plus précise.'
              : 'No current QPP amount detected. Add your amounts for a more accurate comparison.'}
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-purple-600" />
            {isFrench ? 'Recommandation pédagogique' : 'Educational recommendation'}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-base text-gray-700">
          {isFrench ? (
            <ul className="list-disc pl-5 space-y-1">
              <li>Testez votre plan avec un coussin de liquidités (3–5 ans) pour réduire le risque de séquence.</li>
              <li>Comparez aussi les impacts fiscaux et la longévité attendue.</li>
              <li>Utilisez le simulateur Monte Carlo pour mettre à l’épreuve votre choix (onglet “Simulateur”).</li>
            </ul>
          ) : (
            <ul className="list-disc pl-5 space-y-1">
              <li>Test your plan with a 3–5 year cash cushion to reduce sequence risk.</li>
              <li>Also compare tax impacts and expected longevity.</li>
              <li>Use the Monte Carlo Simulator to put your choice to the test.</li>
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
