import { useCalculatorCopy } from '@/features/retirement/translations/calculatorCopy';
﻿import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './card';
import { Button } from './button';
import { Alert, AlertDescription } from './alert';
import { Badge } from './badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs';
import GuidedPageIntro from './GuidedPageIntro';
import NextStepPanel from './NextStepPanel';
import { Clock, Calculator, TrendingUp, Calendar, Target, AlertTriangle, CheckCircle, Info, DollarSign } from 'lucide-react';

interface CPPTimingScenario {
  id: string;
  name: string;
  description: string;
  startAge: number;
  adjustmentRate: number;
  monthlyBenefit: number;
  lifetimeValue: number;
  breakEvenAge: number;
  pros: string[];
  cons: string[];
  bestFor: string[];
}

interface CPPCalculation {
  baseMonthlyBenefit: number;
  startAge: number;
  adjustedMonthlyBenefit: number;
  lifetimeValue: number;
  breakEvenAge: number;
  totalAdjustment: number;
}

const CPPTimingOptimizationModule: React.FC = () => {
  const copy = useCalculatorCopy();
  const [selectedScenario, setSelectedScenario] = useState<string>('standard');
  const [calculationInputs, setCalculationInputs] = useState({
    baseMonthlyBenefit: 1200,
    startAge: 65,
    lifeExpectancy: 85,
    inflationRate: 2.5,
    discountRate: 3.0
  });

  const cppScenarios: CPPTimingScenario[] = [
    {
      id: 'early',
      name: 'Début précoce (60 ans)',
      description: 'Commencer les prestations RRQ/CPP dès 60 ans avec réduction permanente',
      startAge: 60,
      adjustmentRate: -36,
      monthlyBenefit: 768, // 64% of full benefit
      lifetimeValue: 230400, // Assuming 25 years
      breakEvenAge: 74,
      pros: [
        'Liquidités immédiates disponibles',
        'Sécurité de recevoir des prestations',
        'Utile si santé précaire ou besoins financiers urgents',
        'Permet de différer autres sources de revenus'
      ],
      cons: [
        'Réduction permanente de 36% des prestations',
        'Perte significative de revenus à long terme',
        'Impact négatif si longévité élevée',
        'Moins avantageux fiscalement'
      ],
      bestFor: [
        'Personnes avec espérance de vie réduite',
        'Besoins financiers immédiats critiques',
        'Stratégie de pont vers autres revenus',
        'Risque de changements futurs des programmes'
      ]
    },
    {
      id: 'standard',
      name: 'Âge standard (65 ans)',
      description: 'Commencer les prestations à l\'âge normal de retraite sans ajustement',
      startAge: 65,
      adjustmentRate: 0,
      monthlyBenefit: 1200, // 100% of full benefit
      lifetimeValue: 240000, // Assuming 20 years
      breakEvenAge: 65,
      pros: [
        'Prestations complètes sans réduction',
        'Âge traditionnel de retraite',
        'Équilibre entre sécurité et optimisation',
        'Coordination naturelle avec autres programmes'
      ],
      cons: [
        'Pas d\'optimisation pour longévité élevée',
        'Opportunité manquée d\'augmentation',
        'Peut ne pas être optimal selon la situation'
      ],
      bestFor: [
        'Espérance de vie moyenne (80-85 ans)',
        'Besoins de revenus immédiats modérés',
        'Approche conservatrice et traditionnelle',
        'Coordination avec cessation d\'emploi'
      ]
    },
    {
      id: 'delayed',
      name: 'Report stratégique (70 ans)',
      description: 'Reporter les prestations jusqu\'à 70 ans pour maximiser les montants',
      startAge: 70,
      adjustmentRate: 42,
      monthlyBenefit: 1704, // 142% of full benefit
      lifetimeValue: 255600, // Assuming 15 years
      breakEvenAge: 82,
      pros: [
        'Augmentation permanente de 42% des prestations',
        'Optimisation pour longévité élevée',
        'Revenus de retraite maximisés',
        'Avantage fiscal potentiel'
      ],
      cons: [
        'Aucune prestation pendant 5 années critiques',
        'Risque si décès prématuré',
        'Nécessite autres sources de revenus',
        'Complexité de planification'
      ],
      bestFor: [
        'Espérance de vie élevée (85+ ans)',
        'Autres sources de revenus suffisantes',
        'Optimisation fiscale avancée',
        'Maximisation du patrimoine familial'
      ]
    },
    {
      id: 'hybrid',
      name: 'Stratégie hybride (67-68 ans)',
      description: 'Compromis entre sécurité et optimisation avec début modérément différé',
      startAge: 67,
      adjustmentRate: 16.8,
      monthlyBenefit: 1402, // 116.8% of full benefit
      lifetimeValue: 252360, // Assuming 18 years
      breakEvenAge: 78,
      pros: [
        'Augmentation significative des prestations',
        'Équilibre risque/rendement optimal',
        'Période d\'attente raisonnable',
        'Flexibilité de planification'
      ],
      cons: [
        'Pas d\'optimisation maximale',
        'Toujours un risque de longévité',
        'Complexité de timing'
      ],
      bestFor: [
        'Approche équilibrée et pragmatique',
        'Espérance de vie légèrement supérieure à la moyenne',
        'Revenus de transition disponibles',
        'Optimisation modérée souhaitée'
      ]
    }
  ];

  const calculateCPP = (): CPPCalculation => {
    const { baseMonthlyBenefit, startAge, lifeExpectancy } = calculationInputs;
    
    // Calculate adjustment based on age
    let totalAdjustment = 0;
    if (startAge < 65) {
      totalAdjustment = (65 - startAge) * 12 * 0.6; // 0.6% per month before 65
    } else if (startAge > 65) {
      totalAdjustment = (startAge - 65) * 12 * 0.7; // 0.7% per month after 65
    }
    
    const adjustedMonthlyBenefit = baseMonthlyBenefit * (1 + totalAdjustment / 100);
    const yearsReceiving = lifeExpectancy - startAge;
    const lifetimeValue = adjustedMonthlyBenefit * 12 * yearsReceiving;
    
    // Calculate break-even age (simplified)
    const standardLifetimeValue = baseMonthlyBenefit * 12 * (lifeExpectancy - 65);
    const breakEvenAge = startAge + (standardLifetimeValue / (adjustedMonthlyBenefit * 12));
    
    return {
      baseMonthlyBenefit,
      startAge,
      adjustedMonthlyBenefit,
      lifetimeValue,
      breakEvenAge: Math.round(breakEvenAge * 10) / 10,
      totalAdjustment
    };
  };

  const calculation = calculateCPP();

  const getScenarioColor = (scenarioId: string): string => {
    switch (scenarioId) {
      case 'early': return 'bg-red-100 text-red-800';
      case 'standard': return 'bg-blue-100 text-blue-800';
      case 'delayed': return 'bg-green-100 text-green-800';
      case 'hybrid': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <GuidedPageIntro
        eyebrow={copy("RRQ et CPP")}
        title={copy("RRQ ou CPP : faut-il commencer à 60, 65 ou 70 ans ?")}
        description={copy("Cette page vous aide à comparer un début à 60, 65 ou 70 ans. Commencez par une estimation réaliste de votre rente à 65 ans, puis comparez l’effet sur vos revenus mensuels et sur votre revenu à vie.")}
        bullets={[
          copy("Commencez par votre montant estimé à 65 ans."),
          copy("Comparez ensuite les scénarios 60, 65 et 70 ans."),
          copy("Terminez en ajoutant cette décision à votre dossier retraite."),
        ]}
        primaryLink={{ label: copy("Préparer mon dossier"), href: copy("/mon-dossier") }}
        secondaryLink={{ label: copy("Voir tous les outils"), href: copy("/outils#revenus") }}
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-6 w-6" />
            {copy("Simulateur RRQ et CPP : comparer 60, 65 ou 70 ans")}
          </CardTitle>
          <CardDescription>
            {copy("Comparez simplement un début à 60, 65 ou 70 ans pour voir l'effet sur votre revenu mensuel et sur votre revenu à vie.")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert className="mb-6">
            <Info className="h-4 w-4" />
            <AlertDescription>
              <strong>{copy("Décision cruciale :")}</strong> {copy("Le timing de vos prestations RRQ/CPP peut représenter une différence de plus de 100 000$ sur votre vie. Cette décision est permanente et irréversible dans la plupart des cas.")}
            </AlertDescription>
          </Alert>

          <Tabs defaultValue="scenarios" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="scenarios">{copy("Comparer les âges")}</TabsTrigger>
              <TabsTrigger value="calculator">{copy("Mes chiffres")}</TabsTrigger>
              <TabsTrigger value="decision">{copy("M'aider à choisir")}</TabsTrigger>
              <TabsTrigger value="strategies">{copy("Cas fréquents")}</TabsTrigger>
            </TabsList>

            <TabsContent value="scenarios" className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {cppScenarios.map((scenario) => (
                  <Card 
                    key={scenario.id} 
                    className={`cursor-pointer transition-all hover:shadow-lg ${selectedScenario === scenario.id ? 'ring-2 ring-blue-500' : ''}`}
                    onClick={() => setSelectedScenario(scenario.id)}
                  >
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between text-lg">
                        <span>{copy(scenario.name)}</span>
                        <Badge className={getScenarioColor(scenario.id)}>
                          {scenario.adjustmentRate > 0 ? '+' : ''}{copy(scenario.adjustmentRate)}%
                        </Badge>
                      </CardTitle>
                      <CardDescription>{copy(scenario.description)}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center p-3 bg-blue-50 rounded">
                          <div className="text-2xl font-bold text-blue-600">
                            {scenario.monthlyBenefit.toLocaleString('fr-CA', {
                              style: 'currency',
                              currency: 'CAD',
                              maximumFractionDigits: 0
                            })}
                          </div>
                          <div className="text-sm text-gray-600">{copy("Mensuel")}</div>
                        </div>
                        <div className="text-center p-3 bg-green-50 rounded">
                          <div className="text-2xl font-bold text-green-600">
                            {scenario.lifetimeValue.toLocaleString('fr-CA', {
                              style: 'currency',
                              currency: 'CAD',
                              maximumFractionDigits: 0
                            })}
                          </div>
                          <div className="text-sm text-gray-600">{copy("Valeur vie")}</div>
                        </div>
                      </div>

                      <div>
                        <div className="text-sm font-medium mb-1">
                          {copy("Seuil de rentabilité :")} <span className="font-bold">{copy(scenario.breakEvenAge)} {copy("ans")}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{ width: `${Math.min((scenario.breakEvenAge - 60) / 30 * 100, 100)}%` }}
                          ></div>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-semibold text-sm mb-2 text-green-700">{copy("Avantages :")}</h4>
                        <ul className="text-sm space-y-1">
                          {scenario.pros.slice(0, 2).map((pro, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <CheckCircle className="h-3 w-3 text-green-600 mt-0.5 flex-shrink-0" />
                              <span>{copy(pro)}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h4 className="font-semibold text-sm mb-2 text-red-700">{copy("Inconvénients :")}</h4>
                        <ul className="text-sm space-y-1">
                          {scenario.cons.slice(0, 2).map((con, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <AlertTriangle className="h-3 w-3 text-red-600 mt-0.5 flex-shrink-0" />
                              <span>{copy(con)}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h4 className="font-semibold text-sm mb-2">{copy("Idéal pour :")}</h4>
                        <div className="flex flex-wrap gap-1">
                          {scenario.bestFor.slice(0, 2).map((best, i) => (
                            <Badge key={i} variant="outline" className="text-xs">
                              {copy(best)}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Card className="bg-yellow-50">
                <CardHeader>
                  <CardTitle className="text-lg text-yellow-800">{copy("Facteurs de décision clés")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <h4 className="font-medium mb-2">{copy("Espérance de vie :")}</h4>
                      <ul className="text-sm space-y-1">
                        <li>• <strong>{copy("Moins de 78 ans :")}</strong> {copy("Début précoce")}</li>
                        <li>• <strong>{copy("78-82 ans :")}</strong> {copy("Âge standard")}</li>
                        <li>• <strong>{copy("Plus de 82 ans :")}</strong> {copy("Report stratégique")}</li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">{copy("Situation financière :")}</h4>
                      <ul className="text-sm space-y-1">
                        <li>• <strong>{copy("Besoins immédiats :")}</strong> {copy("Début précoce")}</li>
                        <li>• <strong>{copy("Revenus suffisants :")}</strong> {copy("Report possible")}</li>
                        <li>• <strong>{copy("Optimisation fiscale :")}</strong> {copy("Timing stratégique")}</li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">{copy("Autres considérations :")}</h4>
                      <ul className="text-sm space-y-1">
                        <li>{copy("• État de santé actuel")}</li>
                        <li>{copy("• Historique familial de longévité")}</li>
                        <li>{copy("• Autres sources de revenus")}</li>
                        <li>{copy("• Objectifs de planification successorale")}</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="calculator" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calculator className="h-5 w-5" />
                    {copy("Mes chiffres de timing RRQ/CPP")}
                  </CardTitle>
                  <CardDescription>
                    {copy("Entrez votre montant estimé et voyez ce que change un début plus tôt ou plus tard.")}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        {copy("Prestation mensuelle de base à 65 ans ($)")}
                      </label>
                      <input
                        type="number"
                        value={calculationInputs.baseMonthlyBenefit}
                        onChange={(e) => setCalculationInputs({
                          ...calculationInputs,
                          baseMonthlyBenefit: Number(e.target.value)
                        })}
                        className="w-full p-2 border rounded-md"
                        min="0"
                        step="50"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        {copy("Âge de début souhaité")}
                      </label>
                      <input
                        type="number"
                        value={calculationInputs.startAge}
                        onChange={(e) => setCalculationInputs({
                          ...calculationInputs,
                          startAge: Number(e.target.value)
                        })}
                        className="w-full p-2 border rounded-md"
                        min="60"
                        max="70"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        {copy("Espérance de vie estimée")}
                      </label>
                      <input
                        type="number"
                        value={calculationInputs.lifeExpectancy}
                        onChange={(e) => setCalculationInputs({
                          ...calculationInputs,
                          lifeExpectancy: Number(e.target.value)
                        })}
                        className="w-full p-2 border rounded-md"
                        min="70"
                        max="100"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        {copy("Taux d'inflation annuel (%)")}
                      </label>
                      <input
                        type="number"
                        value={calculationInputs.inflationRate}
                        onChange={(e) => setCalculationInputs({
                          ...calculationInputs,
                          inflationRate: Number(e.target.value)
                        })}
                        className="w-full p-2 border rounded-md"
                        min="0"
                        max="10"
                        step="0.1"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
                    <Card>
                      <CardContent className="p-4">
                        <div className="text-2xl font-bold text-blue-600">
                          {calculation.adjustedMonthlyBenefit.toLocaleString('fr-CA', {
                            style: 'currency',
                            currency: 'CAD',
                            maximumFractionDigits: 0
                          })}
                        </div>
                        <div className="text-sm text-gray-600">{copy("Prestation mensuelle ajustée")}</div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-4">
                        <div className="text-2xl font-bold text-green-600">
                          {calculation.lifetimeValue.toLocaleString('fr-CA', {
                            style: 'currency',
                            currency: 'CAD',
                            maximumFractionDigits: 0
                          })}
                        </div>
                        <div className="text-sm text-gray-600">{copy("Valeur totale à vie")}</div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-4">
                        <div className="text-2xl font-bold text-purple-600">
                          {calculation.totalAdjustment > 0 ? '+' : ''}{calculation.totalAdjustment.toFixed(1)}%
                        </div>
                        <div className="text-sm text-gray-600">{copy("Ajustement total")}</div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-4">
                        <div className="text-2xl font-bold text-orange-600">
                          {copy(calculation.breakEvenAge)}
                        </div>
                        <div className="text-sm text-gray-600">{copy("Âge de rentabilité")}</div>
                      </CardContent>
                    </Card>
                  </div>

                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      <strong>{copy("Analyse :")}</strong> {copy("Avec vos paramètres, commencer à")} {copy(calculation.startAge)} {copy("ans vous donnerait")}{' '}
                      <strong>{calculation.adjustedMonthlyBenefit.toLocaleString('fr-CA', {
                        style: 'currency',
                        currency: 'CAD',
                        maximumFractionDigits: 0
                      })}</strong> {copy("par mois. Le seuil de rentabilité par rapport au début à 65 ans serait à")}{' '}
                      <strong>{copy(calculation.breakEvenAge)} {copy("ans")}</strong>.
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="decision" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    {copy("M'aider à choisir")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="bg-green-50">
                      <CardHeader>
                        <CardTitle className="text-lg text-green-800">{copy("Arguments pour le report (70 ans)")}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2 text-sm">
                          <li className="flex items-start gap-2">
                            <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                            <span><strong>{copy("Longévité familiale :")}</strong> {copy("Parents/grands-parents ont vécu 85+ ans")}</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                            <span><strong>{copy("Excellente santé :")}</strong> {copy("Mode de vie sain, pas de problèmes majeurs")}</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                            <span><strong>{copy("Autres revenus :")}</strong> {copy("REER/FERR, pensions, revenus suffisants")}</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                            <span><strong>{copy("Optimisation fiscale :")}</strong> {copy("Stratégie de minimisation d'impôt")}</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                            <span><strong>{copy("Héritage :")}</strong> {copy("Maximiser les prestations pour le conjoint survivant")}</span>
                          </li>
                        </ul>
                      </CardContent>
                    </Card>

                    <Card className="bg-red-50">
                      <CardHeader>
                        <CardTitle className="text-lg text-red-800">{copy("Arguments pour le début précoce (60 ans)")}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2 text-sm">
                          <li className="flex items-start gap-2">
                            <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                            <span><strong>{copy("Santé précaire :")}</strong> {copy("Problèmes de santé ou espérance de vie réduite")}</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                            <span><strong>{copy("Besoins financiers :")}</strong> {copy("Revenus insuffisants, dettes importantes")}</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                            <span><strong>{copy("Cessation d'emploi :")}</strong> {copy("Perte d'emploi involontaire ou épuisement")}</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                            <span><strong>{copy("Sécurité :")}</strong> {copy("Préférence pour la certitude vs optimisation")}</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                            <span><strong>{copy("Stratégie de pont :")}</strong> {copy("Utiliser RRQ/CPP pour préserver autres actifs")}</span>
                          </li>
                        </ul>
                      </CardContent>
                    </Card>
                  </div>

                  <Card className="bg-blue-50">
                    <CardHeader>
                      <CardTitle className="text-lg text-blue-800">{copy("Petit repère pour vous orienter")}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <h4 className="font-medium mb-2">{copy("Évaluez votre situation :")}</h4>
                            <div className="space-y-2 text-sm">
                              <div className="flex items-center gap-2">
                                <input type="checkbox" id="health" className="rounded" />
                                <label htmlFor="health">{copy("Excellente santé et longévité familiale")}</label>
                              </div>
                              <div className="flex items-center gap-2">
                                <input type="checkbox" id="income" className="rounded" />
                                <label htmlFor="income">{copy("Autres revenus suffisants jusqu'à 70 ans")}</label>
                              </div>
                              <div className="flex items-center gap-2">
                                <input type="checkbox" id="optimize" className="rounded" />
                                <label htmlFor="optimize">{copy("Objectif d'optimisation à long terme")}</label>
                              </div>
                              <div className="flex items-center gap-2">
                                <input type="checkbox" id="spouse" className="rounded" />
                                <label htmlFor="spouse">{copy("Conjoint bénéficierait des prestations maximisées")}</label>
                              </div>
                            </div>
                          </div>
                          <div>
                            <h4 className="font-medium mb-2">{copy("Facteurs de risque :")}</h4>
                            <div className="space-y-2 text-sm">
                              <div className="flex items-center gap-2">
                                <input type="checkbox" id="health-risk" className="rounded" />
                                <label htmlFor="health-risk">{copy("Problèmes de santé significatifs")}</label>
                              </div>
                              <div className="flex items-center gap-2">
                                <input type="checkbox" id="financial-need" className="rounded" />
                                <label htmlFor="financial-need">{copy("Besoins financiers immédiats")}</label>
                              </div>
                              <div className="flex items-center gap-2">
                                <input type="checkbox" id="job-loss" className="rounded" />
                                <label htmlFor="job-loss">{copy("Perte d'emploi ou incapacité de travailler")}</label>
                              </div>
                              <div className="flex items-center gap-2">
                                <input type="checkbox" id="security" className="rounded" />
                                <label htmlFor="security">{copy("Préférence pour la sécurité immédiate")}</label>
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <Alert>
                          <Info className="h-4 w-4" />
                          <AlertDescription>
                            <strong>{copy("Repère simple :")}</strong> {copy("Si vous vous reconnaissez surtout dans les éléments en faveur du report, attendre peut être logique. Si les besoins immédiats et les risques dominent, un début plus tôt peut mieux convenir.")}
                          </AlertDescription>
                        </Alert>
                      </div>
                    </CardContent>
                  </Card>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="strategies" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    {copy("Cas fréquents de timing")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="bg-blue-50">
                      <CardHeader>
                        <CardTitle className="text-lg text-blue-800">{copy("Stratégie du \"Bridge\"")}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm mb-3">
                          {copy("Utiliser les prestations RRQ/CPP précoces comme pont financier tout en préservant d'autres actifs.")}
                        </p>
                        <ul className="text-sm space-y-1">
                          <li>{copy("• Commencer RRQ/CPP à 60-62 ans")}</li>
                          <li>{copy("• Préserver REER/FERR pour plus tard")}</li>
                          <li>{copy("• Permettre croissance continue des investissements")}</li>
                          <li>{copy("• Réduire le stress financier de transition")}</li>
                        </ul>
                      </CardContent>
                    </Card>

                    <Card className="bg-green-50">
                      <CardHeader>
                        <CardTitle className="text-lg text-green-800">{copy("Optimisation fiscale coordonnée")}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm mb-3">
                          {copy("Coordonner le timing RRQ/CPP avec d'autres stratégies fiscales pour minimiser l'impôt total.")}
                        </p>
                        <ul className="text-sm space-y-1">
                          <li>{copy("• Synchroniser avec fonte REER")}</li>
                          <li>{copy("• Utiliser fractionnement de pension à 65+")}</li>
                          <li>{copy("• Optimiser les tranches d'imposition")}</li>
                          <li>{copy("• Maximiser les crédits d'impôt disponibles")}</li>
                        </ul>
                      </CardContent>
                    </Card>

                    <Card className="bg-purple-50">
                      <CardHeader>
                        <CardTitle className="text-lg text-purple-800">{copy("Stratégie de couple")}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm mb-3">
                          {copy("Optimiser le timing des deux conjoints pour maximiser les prestations familiales totales.")}
                        </p>
                        <ul className="text-sm space-y-1">
                          <li>{copy("• Échelonner les dates de début")}</li>
                          <li>{copy("• Considérer les différences d'âge")}</li>
                          <li>{copy("• Optimiser les prestations de survivant")}</li>
                          <li>{copy("• Coordonner avec autres revenus du couple")}</li>
                        </ul>
                      </CardContent>
                    </Card>

                    <Card className="bg-orange-50">
                      <CardHeader>
                        <CardTitle className="text-lg text-orange-800">{copy("Stratégie de longévité")}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm mb-3">
                          {copy("Maximiser les prestations pour une retraite de 30+ ans en reportant au maximum.")}
                        </p>
                        <ul className="text-sm space-y-1">
                          <li>{copy("• Reporter jusqu'à 70 ans si possible")}</li>
                          <li>{copy("• Utiliser autres sources de revenus temporaires")}</li>
                          <li>{copy("• Maximiser les prestations indexées à vie")}</li>
                          <li>{copy("• Protéger contre l'inflation à long terme")}</li>
                        </ul>
                      </CardContent>
                    </Card>
                  </div>

                  <Alert>
                    <DollarSign className="h-4 w-4" />
                    <AlertDescription>
                      <strong>{copy("À retenir :")}</strong> {copy("Le bon âge dépend rarement d'un seul chiffre. L'idéal est de relier cette décision à vos autres revenus, à vos retraits et à votre situation de couple.")}
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
          <NextStepPanel
            title={copy("Prochaine étape")}
            text={copy("Quand vous avez une idée du meilleur âge pour demander votre RRQ, ajoutez cette décision à votre dossier et vérifiez ensuite son impact sur vos retraits et votre impôt.")}
            primaryLabel={copy("Préparer mon dossier")}
            primaryHref={copy("/mon-dossier")}
            secondaryLabel={copy("Voir les outils fiscaux")}
            secondaryHref={copy("/outils#impots")}
          />
          <p className="mt-6 text-sm leading-6" style={{ color: '#64748b' }}>
            {copy("Ces outils sont fournis à titre éducatif uniquement et ne constituent pas des conseils financiers, fiscaux ou juridiques. Les projections sont basées sur des hypothèses et ne garantissent pas les résultats futurs. Consultez un planificateur financier agréé pour des conseils adaptés à votre situation.")}
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default CPPTimingOptimizationModule;


