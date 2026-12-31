import { useCalculatorCopy } from '@/features/retirement/translations/calculatorCopy';
import { minimumRrif } from '../../domain/retirement/Rrif';
﻿import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import GuidedPageIntro from '@/components/ui/GuidedPageIntro';
import NextStepPanel from '@/components/ui/NextStepPanel';
import { Calculator, TrendingDown, PieChart, Target, Info, DollarSign } from 'lucide-react';

interface TaxOptimizationData {
  currentAge: number;
  retirementAge: number;
  currentIncome: number;
  rrspValue: number;
  ferrValue: number;
  opened: boolean;
  useSpouse: boolean;
  electedAge: number;
  celiValue: number;
  nonRegisteredValue: number;
  pensionIncome: number;
  rrqCppIncome: number;
  svIncome: number;
  marginalTaxRate: number;
  province: 'QC' | 'ON' | 'BC' | 'AB' | 'SK' | 'MB' | 'NB' | 'NS' | 'PE' | 'NL' | 'YT' | 'NT' | 'NU';
  hasSpouse: boolean;
  spouseIncome: number;
}

interface TaxOptimizationStrategy {
  strategy: string;
  description: string;
  potentialSavings: number;
  complexity: 'low' | 'medium' | 'high';
  timeline: 'immediate' | 'short-term' | 'long-term';
  governmentProgram?: string;
}

interface OptimizationResult {
  grossWithdrawals: number;
  estimatedTax: number;
  netWithdrawals: number;
  strategies: TaxOptimizationStrategy[];
  withdrawalSequence: Array<{
    source: string;
    amount: number;
    taxImpact: number;
    netAmount: number;
    reasoning: string;
  }>;
  incomeSplittingOpportunities: Array<{
    type: string;
    maxAmount: number;
    savings: number;
    eligibilityAge: number;
  }>;
}

const MultiSourceTaxOptimizationModule: React.FC = () => {
  const copy = useCalculatorCopy();
  const [data, setData] = useState<TaxOptimizationData>({
    currentAge: 60,
    retirementAge: 65,
    currentIncome: 80000,
    rrspValue: 400000,
    ferrValue: 0, opened: false, useSpouse: false, electedAge: 0,
    celiValue: 100000,
    nonRegisteredValue: 150000,
    pensionIncome: 30000,
    rrqCppIncome: 15000,
    svIncome: 8500,
    marginalTaxRate: 37.1,
    province: 'QC',
    hasSpouse: false,
    spouseIncome: 0
  });

  const [optimization, setOptimization] = useState<OptimizationResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  // Calcul de l'optimisation fiscale selon les règles gouvernementales
  const validFerr = [data.celiValue,data.nonRegisteredValue].every(n=>Number.isFinite(n)&&n>=0&&n<=1e12) && Number.isInteger(data.currentAge) && data.currentAge >= 18 && data.currentAge <= 120
    && Number.isFinite(data.ferrValue) && data.ferrValue >= 0 && data.ferrValue <= 1e12
    && (!data.useSpouse || (Number.isInteger(data.electedAge) && data.electedAge >= 18 && data.electedAge <= 120));
  const mandatory = validFerr ? minimumRrif(data.ferrValue, data.currentAge, data.opened,
    data.useSpouse ? data.electedAge : undefined) : 0;

  const calculateTaxOptimization = useCallback(() => {
    setIsCalculating(true);
    
    const totalRetirementIncome = data.pensionIncome + data.rrqCppIncome + data.svIncome;
    const totalAssets = data.rrspValue + data.ferrValue + data.celiValue + data.nonRegisteredValue;
    
    // Pistes simples d'optimisation basées sur les règles gouvernementales
    const strategies: TaxOptimizationStrategy[] = [];
    
    // 1. Fractionnement de revenu de pension (65 ans+)
    if (data.hasSpouse && data.currentAge >= 65) {
      const maxSplittableIncome = Math.min(totalRetirementIncome * 0.5, 
        Math.abs(data.currentIncome - data.spouseIncome) * 0.5);
      const potentialSavings = maxSplittableIncome * 0.15;
      
      strategies.push({
        strategy: 'Fractionnement de Revenu de Pension',
        description: 'Transférez jusqu\'à 50% de votre revenu de pension admissible à votre conjoint pour réduire l\'impôt total du couple.',
        potentialSavings,
        complexity: 'low',
        timeline: 'immediate',
        governmentProgram: 'Loi de l\'impôt sur le revenu - Article 60.03'
      });
    }
    
    // 2. Report des prestations RRQ/RPC
    if (data.currentAge < 70) {
      const delayYears = Math.min(5, 70 - data.currentAge);
      const bonification = delayYears * 0.7 * 12;
      const additionalIncome = data.rrqCppIncome * (bonification / 100);
      const potentialSavings = additionalIncome * 0.25 * 15;
      
      strategies.push({
        strategy: 'Report des Prestations RRQ/RPC',
        description: `Reporter vos prestations jusqu'à 70 ans augmente votre rente de ${bonification.toFixed(1)}% à vie.`,
        potentialSavings,
        complexity: 'low',
        timeline: 'long-term',
        governmentProgram: 'Régime de rentes du Québec / Régime de pensions du Canada'
      });
    }
    
    // 3. Optimisation de la séquence de retrait
    if (totalAssets > 100000) {
      const celiFirst = data.celiValue * 0.05;
      const taxSavings = celiFirst * (data.marginalTaxRate / 100);
      
      strategies.push({
        strategy: 'Séquence de Retrait Optimisée',
        description: 'Après le minimum du FERR, comparez les retraits du CELI et des placements non enregistrés.',
        potentialSavings: taxSavings * 10,
        complexity: 'medium',
        timeline: 'immediate',
        governmentProgram: 'Illustration seulement'
      });
    }
    
    // Calcul de la séquence de retrait optimale
    const withdrawalSequence = [
      {
        source: 'FERR (Minimum Obligatoire)',
        amount: mandatory,
        taxImpact: mandatory * (data.marginalTaxRate / 100),
        netAmount: mandatory * (1 - data.marginalTaxRate / 100),
        reasoning: 'Montant minimal avant impôt, nul pendant l’année d’ouverture'
      },
      {
        source: 'CELI',
        amount: data.celiValue * 0.05,
        taxImpact: 0,
        netAmount: data.celiValue * 0.05,
        reasoning: 'Aucun impôt, n\'affecte pas les prestations gouvernementales'
      },
      {
        source: 'Comptes Non-Enregistrés',
        amount: data.nonRegisteredValue * 0.04,
        taxImpact: data.nonRegisteredValue * 0.04 * 0.25 * 0.5 * (data.marginalTaxRate / 100),
        netAmount: data.nonRegisteredValue * 0.04 * (1 - 0.25 * 0.5 * (data.marginalTaxRate / 100)),
        reasoning: 'Gain hypothétique de 25 % du retrait, inclus à 50 %'
      }
    ];
    
    // Opportunités de fractionnement de revenu
    const incomeSplittingOpportunities = [];
    
    if (data.hasSpouse) {
      incomeSplittingOpportunities.push({
        type: 'Revenu de Pension',
        maxAmount: totalRetirementIncome * 0.5,
        savings: Math.abs(data.currentIncome - data.spouseIncome) * 0.1,
        eligibilityAge: 65
      });
      
      if (data.currentAge < 71) {
        incomeSplittingOpportunities.push({
          type: 'REER Conjoint',
          maxAmount: 33810,
          savings: 33810 * (data.marginalTaxRate / 100) * 0.3,
          eligibilityAge: data.currentAge
        });
      }
    }
    
    setOptimization({
      grossWithdrawals: withdrawalSequence.reduce((sum,x)=>sum+x.amount,0),
      estimatedTax: withdrawalSequence.reduce((sum,x)=>sum+x.taxImpact,0),
      netWithdrawals: withdrawalSequence.reduce((sum,x)=>sum+x.netAmount,0),
      strategies: strategies.sort((a, b) => b.potentialSavings - a.potentialSavings),
      withdrawalSequence,
      incomeSplittingOpportunities
    });
    
    setIsCalculating(false);
  }, [data]);

  const handleInputChange = (field: keyof TaxOptimizationData, value: string | boolean) => {
    setOptimization(null);
    if (typeof value === 'boolean') {
      setData(prev => ({ ...prev, [field]: value }));
    } else {
      const numValue = parseFloat(value) || 0;
      setData(prev => ({ ...prev, [field]: numValue }));
    }
  };

  const handleSelectChange = (field: keyof TaxOptimizationData, value: string) => {
    setData(prev => ({ ...prev, [field]: value as any }));
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('fr-CA', {
      style: 'currency',
      currency: 'CAD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount).replace('$', '').trim() + ' $';
  };

  const getComplexityColor = (complexity: string): string => {
    switch (complexity) {
      case 'low': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTimelineColor = (timeline: string): string => {
    switch (timeline) {
      case 'immediate': return 'bg-blue-100 text-blue-800';
      case 'short-term': return 'bg-purple-100 text-purple-800';
      case 'long-term': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <GuidedPageIntro
        eyebrow={copy("Impôt à la retraite")}
        title={copy("Calculateur pour payer moins d’impôt à la retraite")}
        description={copy("Cette page compare vos revenus de pension, vos retraits REER ou FERR, votre CELI et vos placements non enregistrés. Le but est de vous montrer dans quel ordre retirer votre argent pour éviter de payer trop d’impôt.")}
        bullets={[
          copy("Entrez d’abord vos montants de revenus et vos soldes principaux."),
          copy("Lancez ensuite le calcul pour voir les stratégies les plus utiles."),
          copy("Gardez surtout les pistes simples à discuter avec votre planificateur."),
        ]}
        primaryLink={{ label: copy("Préparer mon dossier"), href: copy("/mon-dossier") }}
        secondaryLink={{ label: copy("Voir les outils fiscaux"), href: copy("/outils#impots") }}
      />

      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-2">
          <TrendingDown className="h-8 w-8 text-green-600" />
          <h1 className="text-3xl font-bold text-gray-900">
            {copy("Payer moins d'impôt à la retraite")}
          </h1>
        </div>
        <p className="text-lg text-gray-600 max-w-3xl mx-auto">
          {copy("Voyez dans quel ordre retirer vos revenus de retraite pour éviter de payer plus d'impôt que nécessaire.")}
        </p>
        
        <Alert className="max-w-2xl mx-auto">
          <Info className="h-4 w-4" />
          <AlertDescription>
            <strong>{copy("Idée clé :")}</strong> {copy("Le même montant d'argent peut avoir un effet fiscal très différent selon qu'il vient d'un REER, d'un FERR, d'un CELI ou d'un compte non enregistré.")}
          </AlertDescription>
        </Alert>
      </div>

      <Tabs defaultValue="calculator" className="w-full">
        <TabsList className="grid h-auto w-full grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          <TabsTrigger value="calculator" className="flex items-center gap-2">
            <Calculator className="h-4 w-4" />
            {copy("Mes chiffres")}
          </TabsTrigger>
          <TabsTrigger value="strategies" className="flex items-center gap-2">
            <Target className="h-4 w-4" />
            {copy("Pistes simples")}
          </TabsTrigger>
          <TabsTrigger value="sequence" className="flex items-center gap-2">
            <PieChart className="h-4 w-4" />
            {copy("Ordre des retraits")}
          </TabsTrigger>
          <TabsTrigger value="education" className="flex items-center gap-2">
            <Info className="h-4 w-4" />
            {copy("À retenir")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="calculator" className="space-y-6">
          <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="h-5 w-5" />
                  {copy("Vos revenus et vos comptes")}
                </CardTitle>
              <CardDescription>
                {copy("Entrez vos revenus et vos soldes principaux pour faire ressortir les pistes les plus utiles.")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-semibold">{copy("Vos renseignements")}</h4>
                  
                  <div>
                    <Label htmlFor="currentAge" className="text-base">{copy("Âge au 1ᵉʳ janvier")}</Label>
                    <Input
                      id="currentAge"
                      type="number"
                      value={data.currentAge || ''}
                      onChange={(e) => handleInputChange('currentAge', e.target.value)}
                      placeholder={copy("Ex: 60")}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="retirementAge">{copy("Âge de Retraite")}</Label>
                    <Input
                      id="retirementAge"
                      type="number"
                      value={data.retirementAge || ''}
                      onChange={(e) => handleInputChange('retirementAge', e.target.value)}
                      placeholder={copy("Ex: 65")}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="province">{copy("Province")}</Label>
                    <select
                      id="province"
                      value={data.province}
                      onChange={(e) => handleSelectChange('province', e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-md"
                    >
                      <option value="QC">{copy("Québec")}</option>
                      <option value="ON">{copy("Ontario")}</option>
                      <option value="BC">{copy("Colombie-Britannique")}</option>
                      <option value="AB">{copy("Alberta")}</option>
                    </select>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="hasSpouse"
                      checked={data.hasSpouse}
                      onChange={(e) => handleInputChange('hasSpouse', e.target.checked)}
                      className="rounded"
                    />
                    <Label htmlFor="hasSpouse">{copy("J'ai un conjoint")}</Label>
                  </div>
                  
                  {data.hasSpouse && (
                    <div>
                      <Label htmlFor="spouseIncome">{copy("Revenu du Conjoint ($/an)")}</Label>
                      <Input
                        id="spouseIncome"
                        type="number"
                        value={data.spouseIncome || ''}
                        onChange={(e) => handleInputChange('spouseIncome', e.target.value)}
                        placeholder={copy("Ex: 50 000")}
                      />
                    </div>
                  )}
                </div>
                
                <div className="space-y-4">
                  <h4 className="font-semibold">{copy("Vos comptes et revenus")}</h4>
                  
                  <div>
                    <Label htmlFor="rrspValue">{copy("Valeur REER ($)")}</Label>
                    <Input
                      id="rrspValue"
                      type="number"
                      value={data.rrspValue || ''}
                      onChange={(e) => handleInputChange('rrspValue', e.target.value)}
                      placeholder={copy("Ex: 400 000")}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="celiValue">{copy("Valeur CELI ($)")}</Label>
                    <Input
                      id="celiValue"
                      type="number"
                      value={data.celiValue || ''}
                      onChange={(e) => handleInputChange('celiValue', e.target.value)}
                      placeholder={copy("Ex: 100 000")}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="pensionIncome">{copy("Revenu de Pension ($/an)")}</Label>
                    <Input
                      id="pensionIncome"
                      type="number"
                      value={data.pensionIncome || ''}
                      onChange={(e) => handleInputChange('pensionIncome', e.target.value)}
                      placeholder={copy("Ex: 30 000")}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="rrqCppIncome">{copy("RRQ/RPC Estimé ($/an)")}</Label>
                    <Input
                      id="rrqCppIncome"
                      type="number"
                      value={data.rrqCppIncome || ''}
                      onChange={(e) => handleInputChange('rrqCppIncome', e.target.value)}
                      placeholder={copy("Ex: 15 000")}
                    />
                  </div>
                </div>
              </div>
              
              <fieldset className="space-y-4 py-4 text-base" data-testid="rrif">
                <legend className="text-lg font-semibold">{copy("Retrait minimal du FERR ordinaire")}</legend>
                <label className="block">{copy("Valeur du FERR au début de l’année ($)")}
                  <Input id="ferrValue" className="text-base" type="number" min="0" step="0.01"
                    value={data.ferrValue || ''} placeholder="0"
                    onChange={e=>handleInputChange('ferrValue',e.target.value)} />
                </label>
                <label className="block"><input type="checkbox" checked={data.opened}
                  onChange={e=>handleInputChange('opened',e.target.checked)} /> {copy("FERR ouvert cette année")}</label>
                <label className="block"><input type="checkbox" checked={data.useSpouse}
                  onChange={e=>handleInputChange('useSpouse',e.target.checked)} /> {copy("J’ai choisi l’âge de mon conjoint à l’ouverture du FERR.")}</label>
                {data.useSpouse && <label className="block">{copy("Âge du conjoint au 1ᵉʳ janvier")}
                  <Input id="electedAge" type="number" min="18" max="120" className="text-base"
                    value={data.electedAge || ''} onChange={e=>handleInputChange('electedAge',e.target.value)} />
                </label>}
                <output className="block text-lg font-semibold" aria-live="polite">{validFerr
                  ? copy("Minimum annuel avant impôt —")+" "+" "+mandatory.toLocaleString('fr-CA',{style:'currency',currency:'CAD'})
                  : copy("Vérifiez la valeur du FERR et les âges en années complètes.")}</output>
              </fieldset>
              <Button
                onClick={calculateTaxOptimization}
                disabled={isCalculating || !validFerr}
                className="w-full"
                size="lg"
              >
                {isCalculating ? copy("Analyse en cours...") : copy("Analyser l'Optimisation Fiscale")}
              </Button>
            </CardContent>
          </Card>

          {optimization && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-green-600" />
                  {copy("Retraits annuels simulés")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-base">{copy("Exemple au taux marginal de 37,1 %. Le calcul inclut le minimum du FERR, 5 % du CELI et 4 % des placements non enregistrés. Il suppose que 25 % du retrait non enregistré représente un gain, dont la moitié est imposable. Les autres revenus sont exclus de ce sommaire.")}</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-red-50 rounded-lg">
                    <div className="text-2xl font-bold text-red-600">
                      {formatCurrency(optimization.grossWithdrawals)}
                    </div>
                    <div className="text-base text-gray-600">{copy("Retraits bruts")}</div>
                  </div>
                  
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      {formatCurrency(optimization.estimatedTax)}
                    </div>
                    <div className="text-base text-gray-600">{copy("Impôt estimé sur les retraits")}</div>
                  </div>
                  
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">
                      {formatCurrency(optimization.netWithdrawals)}
                    </div>
                    <div className="text-base text-gray-600">{copy("Liquidités nettes")}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="strategies" className="space-y-6">
          {optimization && (
            <div className="space-y-4">
              <h3 className="text-xl font-semibold">{copy("Pistes pour réduire votre impôt")}</h3>
              
              {optimization.strategies.map((strategy, index) => (
                <Card key={index}>
                  <CardHeader>
                    <CardTitle className="text-lg">{copy(strategy.strategy)}</CardTitle>
                    <CardDescription>{copy(strategy.description)}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex justify-between items-center">
                      <div className="flex gap-2">
                        <Badge className={getComplexityColor(strategy.complexity)}>
                          {strategy.complexity === 'low' ? copy("Faible") :
                           strategy.complexity === 'medium' ? copy("Moyenne") : copy("Élevée")}
                        </Badge>
                        <Badge className={getTimelineColor(strategy.timeline)}>
                          {strategy.timeline === 'immediate' ? copy("Immédiat") :
                           strategy.timeline === 'short-term' ? copy("Court terme") : copy("Long terme")}
                        </Badge>
                      </div>
                      <div className="text-lg font-bold text-green-600">
                        {formatCurrency(strategy.potentialSavings)}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="sequence" className="space-y-6">
          {optimization && (
            <Card>
              <CardHeader>
                <CardTitle>{copy("Séquence de Retrait Optimale")}</CardTitle>
                <CardDescription>
                  {copy("Ordre recommandé pour minimiser l'impact fiscal")}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {optimization.withdrawalSequence.map((withdrawal, index) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <h4 className="font-semibold">{index + 1}. {copy(withdrawal.source)}</h4>
                        <Badge variant="outline">
                          {copy("Net:")} {formatCurrency(withdrawal.netAmount)}
                        </Badge>
                      </div>
                      <p className="text-base text-gray-600">{copy(withdrawal.reasoning)}</p>
                      <div className="mt-2 text-base text-gray-500">
                        {copy("Montant:")} {formatCurrency(withdrawal.amount)} {copy("| Impôt:")} {formatCurrency(withdrawal.taxImpact)}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="education" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{copy("À retenir")}</CardTitle>
              <CardDescription>
                {copy("Les repères simples à garder en tête avant de parler stratégie avec votre planificateur.")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h4 className="font-semibold text-lg">{copy("Règles utiles")}</h4>
                
                <div className="p-4 bg-blue-50 rounded-lg">
                  <h5 className="font-medium">{copy("Fractionnement de Revenu de Pension")}</h5>
                  <p className="text-base text-gray-600 mt-2">
                    {copy("À partir de 65 ans, vous pouvez transférer jusqu'à 50% de votre revenu de pension admissible à votre conjoint pour réduire l'impôt total du couple.")}
                  </p>
                </div>
                
                <div className="p-4 bg-green-50 rounded-lg">
                  <h5 className="font-medium">{copy("Report des Prestations RRQ/RPC")}</h5>
                  <p className="text-base text-gray-600 mt-2">
                    {copy("Reporter vos prestations après 65 ans les augmente de 0,7% par mois, soit 8,4% par année jusqu'à 70 ans.")}
                  </p>
                </div>
                
                <div className="p-4 bg-yellow-50 rounded-lg">
                  <h5 className="font-medium">{copy("Crédit d'Impôt pour Revenu de Pension")}</h5>
                  <p className="text-base text-gray-600 mt-2">
                    {copy("Crédit de 2 000$ sur le revenu de pension admissible, disponible dès 65 ans ou en cas de décès du conjoint.")}
                  </p>
                </div>
              </div>
              
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  <strong>{copy("À retenir :")}</strong> {copy("Le but n'est pas d'appliquer une stratégie compliquée. Le plus utile est souvent d'arriver avec 2 ou 3 pistes claires à valider avec votre planificateur.")}
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      <NextStepPanel
        title={copy("Prochaine étape")}
        text={copy("Gardez les 2 ou 3 stratégies les plus simples et ajoutez-les à votre dossier. C’est souvent suffisant pour avoir une discussion beaucoup plus productive avec votre planificateur.")}
        primaryLabel={copy("Préparer mon dossier")}
        primaryHref={copy("/mon-dossier")}
        secondaryLabel={copy("Voir les revenus de retraite")}
        secondaryHref={copy("/outils#revenus")}
      />
      <p className="text-base leading-6" style={{ color: '#64748b' }}>
        {copy("Ces outils sont fournis à titre éducatif uniquement et ne constituent pas des conseils financiers, fiscaux ou juridiques. Les projections sont basées sur des hypothèses et ne garantissent pas les résultats futurs. Consultez un planificateur financier agréé pour des conseils adaptés à votre situation.")}
      </p>
    </div>
  );
};

export default MultiSourceTaxOptimizationModule;


