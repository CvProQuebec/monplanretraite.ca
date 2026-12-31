import { useCalculatorCopy } from '@/features/retirement/translations/calculatorCopy';
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './card';
import { Button } from './button';
import { Alert, AlertDescription } from './alert';
import { Badge } from './badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs';
import { TrendingUp, Calculator, BarChart3, Calendar, Target, AlertTriangle, CheckCircle, Info, DollarSign, Activity } from 'lucide-react';

interface WithdrawalStrategy {
  id: string;
  name: string;
  description: string;
  riskLevel: 'Conservateur' | 'Modéré' | 'Agressif';
  complexity: 'Simple' | 'Intermédiaire' | 'Avancé';
  marketDependency: 'Faible' | 'Modérée' | 'Élevée';
  pros: string[];
  cons: string[];
  bestFor: string[];
  implementation: string[];
}

interface CashFlowBuffer {
  id: string;
  name: string;
  duration: string;
  amount: number;
  purpose: string;
  replenishment: string;
  advantages: string[];
}

const DynamicWithdrawalPlanningModule: React.FC = () => {
  const copy = useCalculatorCopy();
  const [selectedStrategy, setSelectedStrategy] = useState<string>('bucket-strategy');
  const [selectedBuffer, setSelectedBuffer] = useState<string>('emergency-buffer');
  const [calculationInputs, setCalculationInputs] = useState({
    portfolioValue: 1000000,
    annualExpenses: 60000,
    safeWithdrawalRate: 4.0,
    inflationRate: 2.5,
    expectedReturn: 6.0,
    cashBufferMonths: 24
  });

  const withdrawalStrategies: WithdrawalStrategy[] = [
    {
      id: 'bucket-strategy',
      name: 'Stratégie des "Buckets" (Seaux)',
      description: 'Division du portefeuille en plusieurs "seaux" selon l\'horizon temporel des besoins',
      riskLevel: 'Modéré',
      complexity: 'Intermédiaire',
      marketDependency: 'Modérée',
      pros: [
        'Sécurité psychologique avec liquidités visibles',
        'Protection contre la volatilité à court terme',
        'Flexibilité d\'ajustement selon les marchés',
        'Approche intuitive et facile à comprendre'
      ],
      cons: [
        'Peut être sous-optimal fiscalement',
        'Nécessite rééquilibrage régulier',
        'Complexité de gestion de multiples comptes',
        'Risque de sur-allocation en liquidités'
      ],
      bestFor: [
        'Retraités récents (65-70 ans)',
        'Personnes anxieuses face à la volatilité',
        'Portefeuilles de taille moyenne à élevée',
        'Ceux qui préfèrent une approche structurée'
      ],
      implementation: [
        'Seau 1: 1-2 ans de dépenses en liquidités',
        'Seau 2: 3-10 ans en obligations et revenus fixes',
        'Seau 3: 10+ ans en actions pour croissance',
        'Révision annuelle et rééquilibrage'
      ]
    },
    {
      id: 'dynamic-withdrawal',
      name: 'Retrait dynamique basé sur les marchés',
      description: 'Ajustement des retraits selon la performance des marchés et la valorisation',
      riskLevel: 'Agressif',
      complexity: 'Avancé',
      marketDependency: 'Élevée',
      pros: [
        'Optimisation selon les conditions de marché',
        'Potentiel de préservation du capital',
        'Adaptation aux cycles économiques',
        'Maximisation des rendements à long terme'
      ],
      cons: [
        'Revenus imprévisibles et variables',
        'Complexité de calcul et de suivi',
        'Stress psychologique des ajustements',
        'Nécessite expertise financière'
      ],
      bestFor: [
        'Investisseurs expérimentés',
        'Portefeuilles importants avec marge',
        'Personnes flexibles sur les dépenses',
        'Ceux qui comprennent les cycles de marché'
      ],
      implementation: [
        'Établir taux de base (ex: 4%)',
        'Ajuster selon valorisation (P/E, CAPE)',
        'Réduire en marchés surévalués',
        'Augmenter en marchés sous-évalués'
      ]
    },
    {
      id: 'floor-ceiling',
      name: 'Stratégie plancher-plafond',
      description: 'Définition d\'un revenu minimum garanti avec potentiel de hausse',
      riskLevel: 'Conservateur',
      complexity: 'Intermédiaire',
      marketDependency: 'Faible',
      pros: [
        'Sécurité du revenu minimum garanti',
        'Potentiel d\'amélioration en bons marchés',
        'Réduction de l\'anxiété financière',
        'Planification budgétaire facilitée'
      ],
      cons: [
        'Coût des garanties (assurances, rentes)',
        'Rendements potentiellement limités',
        'Complexité des produits d\'assurance',
        'Moins de flexibilité'
      ],
      bestFor: [
        'Retraités conservateurs',
        'Ceux avec peu d\'autres revenus garantis',
        'Personnes âgées (75+ ans)',
        'Situations de santé précaire'
      ],
      implementation: [
        'Plancher: Rentes ou obligations garanties',
        'Plafond: Portion en actions pour croissance',
        'Révision périodique des allocations',
        'Ajustement selon l\'âge et les besoins'
      ]
    },
    {
      id: 'total-return',
      name: 'Approche rendement total',
      description: 'Focus sur le rendement total du portefeuille plutôt que sur les dividendes',
      riskLevel: 'Modéré',
      complexity: 'Simple',
      marketDependency: 'Modérée',
      pros: [
        'Optimisation fiscale des gains en capital',
        'Flexibilité dans le choix des ventes',
        'Diversification maximale possible',
        'Simplicité de mise en œuvre'
      ],
      cons: [
        'Nécessite discipline pour les ventes',
        'Peut créer de l\'anxiété (vendre du capital)',
        'Timing des ventes peut être sous-optimal',
        'Moins prévisible que les dividendes'
      ],
      bestFor: [
        'Investisseurs disciplinés',
        'Ceux qui comprennent l\'efficacité fiscale',
        'Portefeuilles diversifiés',
        'Personnes à l\'aise avec la volatilité'
      ],
      implementation: [
        'Construire portefeuille diversifié',
        'Vendre périodiquement pour besoins',
        'Prioriser gains en capital vs dividendes',
        'Rééquilibrer lors des ventes'
      ]
    }
  ];

  const cashFlowBuffers: CashFlowBuffer[] = [
    {
      id: 'emergency-buffer',
      name: 'Tampon d\'urgence (12 mois)',
      duration: '12 mois',
      amount: calculationInputs.annualExpenses,
      purpose: 'Couvrir les dépenses essentielles en cas de crise majeure',
      replenishment: 'Reconstituer dès que possible après utilisation',
      advantages: [
        'Sécurité psychologique maximale',
        'Protection contre tous types de crises',
        'Évite les ventes forcées en mauvais marchés'
      ]
    },
    {
      id: 'market-buffer',
      name: 'Tampon de marché (24 mois)',
      duration: '24 mois',
      amount: calculationInputs.annualExpenses * 2,
      purpose: 'Éviter les retraits pendant les corrections de marché',
      replenishment: 'Reconstituer pendant les marchés haussiers',
      advantages: [
        'Protection contre la séquence des rendements',
        'Permet d\'attendre la récupération des marchés',
        'Réduit l\'impact des corrections sur le portefeuille'
      ]
    },
    {
      id: 'opportunity-buffer',
      name: 'Tampon d\'opportunité (6 mois)',
      duration: '6 mois',
      amount: calculationInputs.annualExpenses * 0.5,
      purpose: 'Financer les opportunités spéciales sans affecter les investissements',
      replenishment: 'Reconstituer selon les priorités',
      advantages: [
        'Flexibilité pour les dépenses imprévues positives',
        'Évite de perturber la stratégie d\'investissement',
        'Permet de saisir les opportunités de vie'
      ]
    }
  ];

  const calculateWithdrawal = () => {
    const { portfolioValue, safeWithdrawalRate, cashBufferMonths, annualExpenses } = calculationInputs;
    const annualWithdrawal = (portfolioValue * safeWithdrawalRate) / 100;
    const monthlyWithdrawal = annualWithdrawal / 12;
    const cashBuffer = (annualExpenses * cashBufferMonths) / 12;
    const investedAmount = portfolioValue - cashBuffer;
    const withdrawalRate = (annualWithdrawal / portfolioValue) * 100;

    return {
      annualWithdrawal,
      monthlyWithdrawal,
      cashBuffer,
      investedAmount,
      withdrawalRate
    };
  };

  const calculation = calculateWithdrawal();

  const getRiskColor = (risk: string): string => {
    switch (risk) {
      case 'Conservateur': return 'bg-green-100 text-green-800';
      case 'Modéré': return 'bg-yellow-100 text-yellow-800';
      case 'Agressif': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getComplexityColor = (complexity: string): string => {
    switch (complexity) {
      case 'Simple': return 'bg-blue-100 text-blue-800';
      case 'Intermédiaire': return 'bg-purple-100 text-purple-800';
      case 'Avancé': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-6 w-6" />
            {copy("Planification dynamique des retraits")}
          </CardTitle>
          <CardDescription>
            {copy("Stratégies avancées pour optimiser les retraits de retraite selon les conditions de marché et les besoins personnels")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert className="mb-6">
            <Info className="h-4 w-4" />
            <AlertDescription>
              <strong>{copy("Approche moderne :")}</strong> {copy("La planification dynamique des retraits va au-delà de la règle des 4% traditionnelle en s'adaptant aux conditions de marché, à l'inflation et aux besoins changeants pour optimiser la durabilité du portefeuille.")}
            </AlertDescription>
          </Alert>

          <Tabs defaultValue="strategies" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="strategies">{copy("Stratégies")}</TabsTrigger>
              <TabsTrigger value="buffers">{copy("Tampons de liquidité")}</TabsTrigger>
              <TabsTrigger value="calculator">{copy("Calculateur")}</TabsTrigger>
              <TabsTrigger value="implementation">{copy("Mise en œuvre")}</TabsTrigger>
            </TabsList>

            <TabsContent value="strategies" className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {withdrawalStrategies.map((strategy) => (
                  <Card 
                    key={strategy.id} 
                    className={`cursor-pointer transition-all hover:shadow-lg ${selectedStrategy === strategy.id ? 'ring-2 ring-blue-500' : ''}`}
                    onClick={() => setSelectedStrategy(strategy.id)}
                  >
                    <CardHeader>
                      <CardTitle className="text-lg">{copy(strategy.name)}</CardTitle>
                      <CardDescription>{copy(strategy.description)}</CardDescription>
                      <div className="flex gap-2 flex-wrap">
                        <Badge className={getRiskColor(strategy.riskLevel)}>
                          {copy(strategy.riskLevel)}
                        </Badge>
                        <Badge className={getComplexityColor(strategy.complexity)}>
                          {copy(strategy.complexity)}
                        </Badge>
                        <Badge variant="outline">
                          {copy("Marché:")} {copy(strategy.marketDependency)}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <h4 className="font-semibold text-sm mb-2 text-green-700">{copy("Avantages :")}</h4>
                        <ul className="text-sm space-y-1">
                          {strategy.pros.slice(0, 2).map((pro, i) => (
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
                          {strategy.cons.slice(0, 2).map((con, i) => (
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
                          {strategy.bestFor.slice(0, 2).map((best, i) => (
                            <Badge key={i} variant="outline" className="text-xs">
                              {copy(best)}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="font-semibold text-sm mb-2">{copy("Mise en œuvre :")}</h4>
                        <ul className="text-sm space-y-1">
                          {strategy.implementation.slice(0, 2).map((step, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <Target className="h-3 w-3 text-blue-600 mt-0.5 flex-shrink-0" />
                              <span>{copy(step)}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Card className="bg-gradient-to-r from-green-50 to-blue-50">
                <CardHeader>
                  <CardTitle className="text-lg">{copy("Comparaison des approches de retrait")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left p-2">{copy("Stratégie")}</th>
                          <th className="text-left p-2">{copy("Prévisibilité")}</th>
                          <th className="text-left p-2">{copy("Potentiel rendement")}</th>
                          <th className="text-left p-2">{copy("Complexité")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b">
                          <td className="p-2">{copy("Buckets")}</td>
                          <td className="p-2">{copy("Élevée")}</td>
                          <td className="p-2">{copy("Modéré")}</td>
                          <td className="p-2">{copy("Moyenne")}</td>
                        </tr>
                        <tr className="border-b">
                          <td className="p-2">{copy("Dynamique")}</td>
                          <td className="p-2">{copy("Variable")}</td>
                          <td className="p-2">{copy("Élevé")}</td>
                          <td className="p-2">{copy("Élevée")}</td>
                        </tr>
                        <tr className="border-b">
                          <td className="p-2">{copy("Plancher-Plafond")}</td>
                          <td className="p-2">{copy("Très élevée")}</td>
                          <td className="p-2">{copy("Limité")}</td>
                          <td className="p-2">{copy("Moyenne")}</td>
                        </tr>
                        <tr>
                          <td className="p-2">{copy("Rendement total")}</td>
                          <td className="p-2">{copy("Modérée")}</td>
                          <td className="p-2">{copy("Élevé")}</td>
                          <td className="p-2">{copy("Faible")}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="buffers" className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {cashFlowBuffers.map((buffer) => (
                  <Card 
                    key={buffer.id} 
                    className={`cursor-pointer transition-all hover:shadow-lg ${selectedBuffer === buffer.id ? 'ring-2 ring-blue-500' : ''}`}
                    onClick={() => setSelectedBuffer(buffer.id)}
                  >
                    <CardHeader>
                      <CardTitle className="text-lg">{copy(buffer.name)}</CardTitle>
                      <div className="flex gap-2">
                        <Badge variant="outline">{copy(buffer.duration)}</Badge>
                        <Badge className="bg-blue-100 text-blue-800">
                          {buffer.amount.toLocaleString('fr-CA', {
                            style: 'currency',
                            currency: 'CAD',
                            maximumFractionDigits: 0
                          })}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <h4 className="font-semibold text-sm mb-2">{copy("Objectif :")}</h4>
                        <p className="text-sm text-gray-600">{copy(buffer.purpose)}</p>
                      </div>

                      <div>
                        <h4 className="font-semibold text-sm mb-2">{copy("Reconstitution :")}</h4>
                        <p className="text-sm text-gray-600">{copy(buffer.replenishment)}</p>
                      </div>

                      <div>
                        <h4 className="font-semibold text-sm mb-2">{copy("Avantages :")}</h4>
                        <ul className="text-sm space-y-1">
                          {buffer.advantages.map((advantage, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <CheckCircle className="h-3 w-3 text-green-600 mt-0.5 flex-shrink-0" />
                              <span>{copy(advantage)}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Card className="bg-yellow-50">
                <CardHeader>
                  <CardTitle className="text-lg text-yellow-800">{copy("Stratégie de tampon recommandée")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center p-4 bg-white rounded">
                        <div className="text-2xl font-bold text-blue-600">12-24</div>
                        <div className="text-sm text-gray-600">{copy("Mois de dépenses")}</div>
                        <div className="text-xs">{copy("en liquidités")}</div>
                      </div>
                      <div className="text-center p-4 bg-white rounded">
                        <div className="text-2xl font-bold text-green-600">2-3%</div>
                        <div className="text-sm text-gray-600">{copy("Du portefeuille")}</div>
                        <div className="text-xs">{copy("en compte épargne")}</div>
                      </div>
                      <div className="text-center p-4 bg-white rounded">
                        <div className="text-2xl font-bold text-purple-600">{copy("Flexible")}</div>
                        <div className="text-sm text-gray-600">{copy("Reconstitution")}</div>
                        <div className="text-xs">{copy("selon les marchés")}</div>
                      </div>
                    </div>

                    <Alert>
                      <DollarSign className="h-4 w-4" />
                      <AlertDescription>
                        <strong>{copy("Règle d'or :")}</strong> {copy("Maintenez toujours 12-24 mois de dépenses en liquidités. Cela vous permet d'éviter de vendre des investissements pendant les corrections de marché et réduit significativement le risque de séquence des rendements.")}
                      </AlertDescription>
                    </Alert>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="calculator" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calculator className="h-5 w-5" />
                    {copy("Calculateur de retrait dynamique")}
                  </CardTitle>
                  <CardDescription>
                    {copy("Personnalisez vos paramètres pour optimiser votre stratégie de retrait")}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        {copy("Valeur du portefeuille ($)")}
                      </label>
                      <input
                        type="number"
                        value={calculationInputs.portfolioValue}
                        onChange={(e) => setCalculationInputs({
                          ...calculationInputs,
                          portfolioValue: Number(e.target.value)
                        })}
                        className="w-full p-2 border rounded-md"
                        min="0"
                        step="50000"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        {copy("Dépenses annuelles ($)")}
                      </label>
                      <input
                        type="number"
                        value={calculationInputs.annualExpenses}
                        onChange={(e) => setCalculationInputs({
                          ...calculationInputs,
                          annualExpenses: Number(e.target.value)
                        })}
                        className="w-full p-2 border rounded-md"
                        min="0"
                        step="5000"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        {copy("Taux de retrait sécuritaire (%)")}
                      </label>
                      <input
                        type="number"
                        value={calculationInputs.safeWithdrawalRate}
                        onChange={(e) => setCalculationInputs({
                          ...calculationInputs,
                          safeWithdrawalRate: Number(e.target.value)
                        })}
                        className="w-full p-2 border rounded-md"
                        min="0"
                        max="10"
                        step="0.1"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        {copy("Tampon de liquidité (mois)")}
                      </label>
                      <input
                        type="number"
                        value={calculationInputs.cashBufferMonths}
                        onChange={(e) => setCalculationInputs({
                          ...calculationInputs,
                          cashBufferMonths: Number(e.target.value)
                        })}
                        className="w-full p-2 border rounded-md"
                        min="6"
                        max="36"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        {copy("Rendement attendu (%)")}
                      </label>
                      <input
                        type="number"
                        value={calculationInputs.expectedReturn}
                        onChange={(e) => setCalculationInputs({
                          ...calculationInputs,
                          expectedReturn: Number(e.target.value)
                        })}
                        className="w-full p-2 border rounded-md"
                        min="0"
                        max="15"
                        step="0.1"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        {copy("Taux d'inflation (%)")}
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
                          {calculation.annualWithdrawal.toLocaleString('fr-CA', {
                            style: 'currency',
                            currency: 'CAD',
                            maximumFractionDigits: 0
                          })}
                        </div>
                        <div className="text-sm text-gray-600">{copy("Retrait annuel")}</div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-4">
                        <div className="text-2xl font-bold text-green-600">
                          {calculation.monthlyWithdrawal.toLocaleString('fr-CA', {
                            style: 'currency',
                            currency: 'CAD',
                            maximumFractionDigits: 0
                          })}
                        </div>
                        <div className="text-sm text-gray-600">{copy("Retrait mensuel")}</div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-4">
                        <div className="text-2xl font-bold text-purple-600">
                          {calculation.cashBuffer.toLocaleString('fr-CA', {
                            style: 'currency',
                            currency: 'CAD',
                            maximumFractionDigits: 0
                          })}
                        </div>
                        <div className="text-sm text-gray-600">{copy("Tampon de liquidité")}</div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-4">
                        <div className="text-2xl font-bold text-orange-600">
                          {calculation.withdrawalRate.toFixed(1)}%
                        </div>
                        <div className="text-sm text-gray-600">{copy("Taux de retrait effectif")}</div>
                      </CardContent>
                    </Card>
                  </div>

                  <Alert>
                    <BarChart3 className="h-4 w-4" />
                    <AlertDescription>
                      <strong>{copy("Analyse :")}</strong> {copy("Votre stratégie génère")}{' '}
                      <strong>{calculation.monthlyWithdrawal.toLocaleString('fr-CA', {
                        style: 'currency',
                        currency: 'CAD',
                        maximumFractionDigits: 0
                      })}</strong> {copy("par mois avec un tampon de sécurité de")}{' '}
                      <strong>{calculation.cashBuffer.toLocaleString('fr-CA', {
                        style: 'currency',
                        currency: 'CAD',
                        maximumFractionDigits: 0
                      })}</strong>{copy(". Le taux de retrait effectif est de")}{' '}
                      <strong>{calculation.withdrawalRate.toFixed(1)}%</strong>.
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="implementation" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="bg-blue-50">
                  <CardHeader>
                    <CardTitle className="text-lg text-blue-800">{copy("Phase 1 : Préparation (6 mois avant)")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                        <span>{copy("Analyser le portefeuille actuel et les besoins")}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                        <span>{copy("Choisir la stratégie de retrait appropriée")}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                        <span>{copy("Établir les tampons de liquidité nécessaires")}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                        <span>{copy("Consulter un conseiller financier si nécessaire")}</span>
                      </li>
                    </ul>
                  </CardContent>
                </Card>

                <Card className="bg-green-50">
                  <CardHeader>
                    <CardTitle className="text-lg text-green-800">{copy("Phase 2 : Mise en place (3 mois)")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span>{copy("Restructurer le portefeuille selon la stratégie")}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span>{copy("Mettre en place les comptes et allocations")}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span>{copy("Automatiser les transferts et rééquilibrages")}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span>{copy("Tester le système avec de petits montants")}</span>
                      </li>
                    </ul>
                  </CardContent>
                </Card>

                <Card className="bg-yellow-50">
                  <CardHeader>
                    <CardTitle className="text-lg text-yellow-800">{copy("Phase 3 : Suivi continu")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                        <span>{copy("Révision trimestrielle des performances")}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                        <span>{copy("Ajustement selon les conditions de marché")}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                        <span>{copy("Rééquilibrage annuel des allocations")}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                        <span>{copy("Adaptation aux changements de besoins")}</span>
                      </li>
                    </ul>
                  </CardContent>
                </Card>

                <Card className="bg-purple-50">
                  <CardHeader>
                    <CardTitle className="text-lg text-purple-800">{copy("Outils de suivi recommandés")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-start gap-2">
                        <Target className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
                        <span>{copy("Tableau de bord de performance mensuel")}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Target className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
                        <span>{copy("Alertes de rééquilibrage automatiques")}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Target className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
                        <span>{copy("Calculateur de taux de retrait dynamique")}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Target className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
                        <span>{copy("Projections de durabilité du portefeuille")}</span>
                      </li>
                    </ul>
                  </CardContent>
                </Card>
              </div>

              <Alert>
                <Calendar className="h-4 w-4" />
                <AlertDescription>
                  <strong>{copy("Conseil de mise en œuvre :")}</strong> {copy("Commencez par une approche simple comme la stratégie des buckets, puis évoluez vers des méthodes plus sophistiquées à mesure que vous gagnez en expérience et en confiance avec votre système de retrait.")}
                </AlertDescription>
              </Alert>
            </TabsContent>
          </Tabs>
          <p className="mt-6 text-sm leading-6" style={{ color: '#64748b' }}>
            {copy("Ces outils sont fournis à titre éducatif uniquement et ne constituent pas des conseils financiers, fiscaux ou juridiques. Les projections sont basées sur des hypothèses et ne garantissent pas les résultats futurs. Consultez un planificateur financier agréé pour des conseils adaptés à votre situation.")}
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default DynamicWithdrawalPlanningModule;
