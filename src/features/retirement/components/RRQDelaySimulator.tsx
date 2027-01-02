import { ageInMonths, estimateRRQ } from '../services/PensionTiming';
// src/features/retirement/components/RRQDelaySimulator.tsx
import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useRetirementData } from '@/features/retirement/hooks/useRetirementData';
import { useLanguage } from '@/features/retirement/hooks/useLanguage';
import { Slider } from '@/components/ui/slider';
import { Info, Clock, AlertTriangle, Calendar, TrendingUp } from 'lucide-react';
import { formatCurrencyOQLF } from '@/utils/localeFormat';

// EN-CA formatter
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

export default function RRQDelaySimulator() {
  const { userData } = useRetirementData();
  const { language } = useLanguage();
  const isFrench = window.location.pathname.startsWith('/en/qpp-') ? false : window.location.pathname.startsWith('/rrq-') || language === 'fr';

  const age1 = useMemo(() => calcAge(userData?.personal?.naissance1), [userData?.personal?.naissance1]);
  const age2 = useMemo(() => calcAge(userData?.personal?.naissance2), [userData?.personal?.naissance2]);

  const now1 = userData?.retirement?.rrqMontantActuel1 ?? 0; // monthly
  const now2 = userData?.retirement?.rrqMontantActuel2 ?? 0;

  // Delay control (months), up to 84 months (7 years) consistent with 72 feature
  const [delayMonths, setDelayMonths] = useState<number>(24);

  // Target ages based on delay from current ages
  const targetAge1 = age1 + delayMonths / 12;
  const targetAge2 = age2 + delayMonths / 12;

  const est1 = estimateAtAgeFromKnown(age1, now1, targetAge1);
  const est2 = estimateAtAgeFromKnown(age2, now2, targetAge2);
  const estTotal = est1 + est2;
  const nowTotal = now1 + now2;

  const deltaMonthly = estTotal - nowTotal; // monthly difference if deferred by delayMonths
  // Simple educational "foregone months" notion: total months of deferral for the older person (worst case)
  const monthsForegone = delayMonths;
  const withinLimit = (!now1 || targetAge1 <= 72) && (!now2 || targetAge2 <= 72);
  const breakEvenYears = withinLimit && deltaMonthly > 0 ? Math.ceil(((nowTotal * monthsForegone) / (deltaMonthly * 12))) : null;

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
            <Clock className="w-5 h-5 text-blue-600" />
            {isFrench ? 'Reporter la rente du RRQ' : 'Deferring your QPP pension'}
          </CardTitle>
          <CardDescription className="text-base">
            {isFrench
              ? 'Estimation du RRQ sans indexation. Avant 65 ans, le calcul suppose une réduction de 0,6 % par mois. Votre taux réel peut être inférieur. Après 65 ans, la hausse cesse à 72 ans.'
              : 'QPP estimate without indexation. Before age 65, this assumes a monthly reduction of 0.6%. Your actual reduction may be smaller. Increases stop at age 72.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Delay slider */}
          <div className="p-4 border rounded-lg bg-white">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-600" />
                <span className="text-base text-gray-700">
                  {isFrench ? 'Mois de report' : 'Months of deferral'}
                </span>
              </div>
              <div className="text-xl font-bold text-blue-700">{delayMonths}</div>
            </div>
            <div className="px-2">
              <Slider
                defaultValue={[delayMonths]}
                min={0}
                max={84}
                step={1}
                onValueChange={(v) => setDelayMonths(v[0] ?? 0)}
                aria-label={isFrench ? 'Mois de report' : 'Months of deferral'}
              />
            </div>
            <div className="text-base text-gray-600 mt-2">
              {isFrench
                ? 'De 0 à 84 mois. Le montant de chaque personne cesse d’augmenter à 72 ans.'
                : '0 to 84 months. Each person’s amount stops increasing at age 72.'}
            </div>
          </div>

          {/* Results */}
          <div className="grid md:grid-cols-3 gap-4">
            <div className="p-4 border rounded-lg bg-white">
              <div className="text-base text-gray-600">{isFrench ? 'Montant actuel' : 'Current amount'}</div>
              <div className="text-2xl font-bold text-blue-700">{fmt(nowTotal)}</div>
              <div className="text-base text-gray-600 mt-1">
                {isFrench ? 'Mensuel (ménage)' : 'Monthly (household)'}
              </div>
            </div>
            <div className="p-4 border rounded-lg bg-white">
              <div className="text-base text-gray-600">
                {isFrench ? 'Montant estimé après report' : 'Estimated amount after deferral'}
              </div>
              <div className="text-2xl font-bold text-emerald-700">{fmt(estTotal)}</div>
              <div className="text-base text-gray-600 mt-1">
                {isFrench ? 'Somme des deux personnes' : 'Sum of both persons'}
              </div>
            </div>
            <div className="p-4 border rounded-lg bg-white">
              <div className="text-base text-gray-600">{isFrench ? 'Différence mensuelle' : 'Monthly difference'}</div>
              <div className={`text-2xl font-bold ${deltaMonthly >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                {fmt(deltaMonthly)}
              </div>
              {breakEvenYears !== null && breakEvenYears !== Infinity && (
                <div className="text-base text-gray-600 mt-1">
                  {isFrench ? 'Années seuil de rentabilité' : 'Break-even years'}:{' '}
                  <span className="font-semibold">{breakEvenYears}</span>
                </div>
              )}
            </div>
          </div>

          <Alert className="border-blue-200 bg-blue-50">
            <Info className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-blue-800">
              {isFrench
                ? 'Vérifiez vos montants dans votre relevé de participation de Retraite Québec avant de prendre une décision.'
              : 'Check your Retraite Québec statement of participation before making a decision.'}
            </AlertDescription>
          </Alert>

          <Alert className="border-amber-200 bg-amber-50">
            <TrendingUp className="h-4 w-4 text-amber-600" />
            <AlertDescription className="text-amber-800">
              {isFrench
                ? 'Astuce: testez ce choix dans le Simulateur Monte Carlo et conservez un coussin de 3–5 ans pour réduire le risque de séquence.'
                : 'Tip: test this choice in the Monte Carlo Simulator and keep a 3–5 year cash cushion to reduce sequence risk.'}
            </AlertDescription>
          </Alert>

          {nowTotal === 0 && (
            <Alert className="border-amber-200 bg-amber-50">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-amber-800">
                {isFrench
                  ? 'Ajoutez vos montants du RRQ actuels pour obtenir une simulation plus précise.'
                  : 'Add your current QPP amounts for a more precise simulation.'}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
