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
import { Calculator, TrendingUp, Shield, AlertTriangle, Info, Target } from 'lucide-react';

interface WithdrawalSequenceData {
  celiBalance: number;
  nonRegisteredBalance: number;
  reerBalance: number;
  ferrBalance: number;
  annualNeeds: number;
  currentAge: number;
  retirementAge: number;
  expectedReturn: number;
  inflationRate: number;
}

interface SequenceResult {
  optimalSequence: string[];
  portfolioLongevity: number;
  totalTaxPaid: number;
  yearByYearProjection: Array<{
    year: number;
    age: number;
    celiBalance: number;
    nonRegisteredBalance: number;
    reerBalance: number;
    ferrBalance: number;
    withdrawal: number;
    taxPaid: number;
    remainingTotal: number;
  }>;
  riskAnalysis: {
    earlyYearsRisk: 'low' | 'medium' | 'high';
    sequenceOfReturnsRisk: number;
    recommendations: string[];
  };
}

const WithdrawalSequenceModule: React.FC = () => {
  const copy = useCalculatorCopy();
  const [data, setData] = useState<WithdrawalSequenceData>({
    celiBalance: 0,
    nonRegisteredBalance: 0,
    reerBalance: 0,
    ferrBalance: 0,
    annualNeeds: 50000,
    currentAge: 65,
    retirementAge: 65,
    expectedReturn: 5,
    inflationRate: 2.5
  });

  const [result, setResult] = useState<SequenceResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  // Calcul de la séquence optimale des retraits selon les règles gouvernementales
  const calculateOptimalSequence = useCallback(() => {
    setIsCalculating(true);
    
    // Simulation sur 35 ans (espérance de vie étendue)
    const projectionYears = 35;
    const yearByYearProjection = [];
    
    // Balances initiales
    let celiBalance = data.celiBalance;
    let nonRegisteredBalance = data.nonRegisteredBalance;
    let reerBalance = data.reerBalance;
    let ferrBalance = data.ferrBalance;
    
    let totalTaxPaid = 0;
    const marginalTaxRate = 0.35; // Taux marginal moyen
    const capitalGainsTaxRate = 0.175; // 50% des gains en capital imposables
    
    // Exemple de séquence après le retrait obligatoire : CELI → Non-enregistré → REER → FERR
    const optimalSequence = [
      'Minimum du FERR existant',
      'CELI (libre d\'impôt)',
      'Comptes non-enregistrés (gains en capital favorables)',
      'REER (report d\'impôt)',
      'FERR (retraits supplémentaires)'
    ];
    
    for (let year = 0; year < projectionYears; year++) {
      const currentAge = data.currentAge + year;
      let annualNeed = data.annualNeeds * Math.pow(1 + data.inflationRate / 100, year);
      let yearlyTax = 0;
      let withdrawal = 0;
      
      // Le minimum du FERR existant est versé avant les retraits facultatifs.
      const minimum = minimumRrif(ferrBalance, currentAge);
      ferrBalance -= minimum;
      withdrawal += minimum;
      yearlyTax += minimum * marginalTaxRate;
      let remainingNeed = Math.max(0, annualNeed - minimum);

      // 1. CELI en premier (libre d'impôt)
      if (remainingNeed > 0 && celiBalance > 0) {
        const celiWithdrawal = Math.min(remainingNeed, celiBalance);
        celiBalance -= celiWithdrawal;
        withdrawal += celiWithdrawal;
        remainingNeed -= celiWithdrawal;
        // Pas d'impôt sur CELI
      }
      
      // 2. Comptes non-enregistrés (gains en capital favorables)
      if (remainingNeed > 0 && nonRegisteredBalance > 0) {
        const nonRegWithdrawal = Math.min(remainingNeed, nonRegisteredBalance);
        nonRegisteredBalance -= nonRegWithdrawal;
        withdrawal += nonRegWithdrawal;
        remainingNeed -= nonRegWithdrawal;
        // Impôt sur gains en capital seulement (50% imposable)
        yearlyTax += nonRegWithdrawal * 0.3 * capitalGainsTaxRate; // 30% gains estimés
      }
      
      // 3. REER (si pas encore converti en FERR)
      if (remainingNeed > 0 && reerBalance > 0 && currentAge <= 70) {
        const reerWithdrawal = Math.min(remainingNeed, reerBalance);
        reerBalance -= reerWithdrawal;
        withdrawal += reerWithdrawal;
        remainingNeed -= reerWithdrawal;
        yearlyTax += reerWithdrawal * marginalTaxRate;
      }
      
      // 4. FERR (retraits obligatoires ou supplémentaires)
      if (remainingNeed > 0 && ferrBalance > 0) {
        const ferrWithdrawal = Math.min(remainingNeed, ferrBalance);
        ferrBalance -= ferrWithdrawal;
        withdrawal += ferrWithdrawal;
        remainingNeed -= ferrWithdrawal;
        yearlyTax += ferrWithdrawal * marginalTaxRate;
      }
      
      // Conversion automatique REER → FERR à 71 ans
      if (currentAge >= 70 && reerBalance > 0) {
        ferrBalance += reerBalance;
        reerBalance = 0;
      }
      
      // Croissance des balances restantes
      celiBalance *= (1 + data.expectedReturn / 100);
      nonRegisteredBalance *= (1 + data.expectedReturn / 100);
      reerBalance *= (1 + data.expectedReturn / 100);
      ferrBalance *= (1 + data.expectedReturn / 100);
      
      totalTaxPaid += yearlyTax;
      
      yearByYearProjection.push({
        year: year + 1,
        age: currentAge,
        celiBalance,
        nonRegisteredBalance,
        reerBalance,
        ferrBalance,
        withdrawal,
        taxPaid: yearlyTax,
        remainingTotal: celiBalance + nonRegisteredBalance + reerBalance + ferrBalance
      });
      
      // Arrêter si tous les fonds sont épuisés
      if (celiBalance + nonRegisteredBalance + reerBalance + ferrBalance <= 0) {
        break;
      }
    }
    
    // Vérifier le risque de séquence des rendements
    const totalBalance = data.celiBalance + data.nonRegisteredBalance + data.reerBalance + data.ferrBalance;
    const withdrawalRate = totalBalance > 0 ? data.annualNeeds / totalBalance : data.annualNeeds > 0 ? 1 : 0;
    
    let earlyYearsRisk: 'low' | 'medium' | 'high' = 'low';
    if (withdrawalRate > 0.05) earlyYearsRisk = 'high';
    else if (withdrawalRate > 0.04) earlyYearsRisk = 'medium';
    
    const sequenceOfReturnsRisk = Math.min(100, withdrawalRate * 100 * 2);
    
    const recommendations = [];
    if (earlyYearsRisk === 'high') {
      recommendations.push('Considérez réduire les retraits des premières années');
      recommendations.push('Maintenez une réserve de liquidités pour les marchés baissiers');
    }
    if (data.celiBalance < data.annualNeeds) {
      recommendations.push('Augmentez votre CELI pour plus de flexibilité libre d\'impôt');
    }
    if (ferrBalance > reerBalance * 2) {
      recommendations.push('Considérez des retraits REER avant 71 ans pour étaler l\'impôt');
    }
    
    const portfolioLongevity = yearByYearProjection.length;
    
    setResult({
      optimalSequence,
      portfolioLongevity,
      totalTaxPaid,
      yearByYearProjection,
      riskAnalysis: {
        earlyYearsRisk,
        sequenceOfReturnsRisk,
        recommendations
      }
    });
    
    setIsCalculating(false);
  }, [data]);

  // Effacer les anciens résultats à chaque modification.
  const handleInputChange = (field: keyof WithdrawalSequenceData, value: string) => {
    setResult(null);
    const numValue = parseFloat(value) || 0;
    setData(prev => ({ ...prev, [field]: numValue }));
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('fr-CA', {
      style: 'currency',
      currency: 'CAD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount).replace('$', '').trim() + ' $';
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <GuidedPageIntro
        eyebrow={copy("Ordre des retraits")}
        title={copy("Décider quel compte retirer en premier")}
        description={copy("Cette page compare un ordre de retraits entre CELI, placements non enregistrés, REER et FERR. Le but est de faire durer votre argent plus longtemps tout en réduisant l’impôt inutile.")}
        bullets={[
          copy("Commencez par vos soldes de comptes."),
          copy("Ajoutez ensuite votre besoin annuel de revenu."),
          copy("Regardez enfin la séquence suggérée et son effet sur la durée de votre portefeuille."),
        ]}
        primaryLink={{ label: copy("Préparer mon dossier"), href: copy("/mon-dossier") }}
        secondaryLink={{ label: copy("Voir les outils fiscaux"), href: copy("/outils#impots") }}
      />

      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-2">
          <TrendingUp className="h-8 w-8 text-blue-600" />
          <h1 className="text-3xl font-bold text-gray-900">
            {copy("Séquence Optimale des Retraits")}
          </h1>
        </div>
        <p className="text-lg text-gray-600 max-w-3xl mx-auto">
          {copy("Optimisez l'ordre de vos retraits pour maximiser la longévité de votre portefeuille et minimiser l'impact fiscal selon les stratégies gouvernementales canadiennes.")}
        </p>
        
        <Alert className="max-w-2xl mx-auto">
          <Info className="h-4 w-4" />
          <AlertDescription>
            <strong>{copy("Basé sur les recommandations du Gouvernement du Canada :")}</strong> {copy("La séquence des retraits peut avoir un impact majeur sur la durabilité de votre portefeuille. Une mauvaise séquence peut réduire la longévité de vos fonds de 5-10 ans.")}
          </AlertDescription>
        </Alert>
      </div>

      <Tabs defaultValue="calculator" className="w-full">
        <TabsList className="grid h-auto w-full grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          <TabsTrigger value="calculator" className="flex items-center gap-2">
            <Calculator className="h-4 w-4" />
            {copy("Mes chiffres")}
          </TabsTrigger>
          <TabsTrigger value="strategy" className="flex items-center gap-2">
            <Target className="h-4 w-4" />
            {copy("Ordre suggéré")}
          </TabsTrigger>
          <TabsTrigger value="analysis" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            {copy("Vérifier le risque")}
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
                {copy("Vos Comptes de Retraite")}
              </CardTitle>
              <CardDescription>
                {copy("Entrez vos soldes pour voir dans quel ordre retirer votre argent de façon plus souple et plus fiscale.")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="celi">{copy("Solde CELI")}</Label>
                    <Input
                      id="celi"
                      type="number"
                      value={data.celiBalance || ''}
                      onChange={(e) => handleInputChange('celiBalance', e.target.value)}
                      placeholder={copy("Ex: 75 000")}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="nonRegistered">{copy("Comptes Non-Enregistrés")}</Label>
                    <Input
                      id="nonRegistered"
                      type="number"
                      value={data.nonRegisteredBalance || ''}
                      onChange={(e) => handleInputChange('nonRegisteredBalance', e.target.value)}
                      placeholder={copy("Ex: 150 000")}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="reer">{copy("Solde REER")}</Label>
                    <Input
                      id="reer"
                      type="number"
                      value={data.reerBalance || ''}
                      onChange={(e) => handleInputChange('reerBalance', e.target.value)}
                      placeholder={copy("Ex: 300 000")}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="ferr">{copy("Solde du FERR déjà ouvert au 1ᵉʳ janvier")}</Label>
                    <Input
                      id="ferr"
                      type="number"
                      value={data.ferrBalance || ''}
                      onChange={(e) => handleInputChange('ferrBalance', e.target.value)}
                      placeholder={copy("Ex: 200 000")}
                    />
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="annualNeeds">{copy("Retraits annuels souhaités avant impôt")}</Label>
                    <Input
                      id="annualNeeds"
                      type="number"
                      value={data.annualNeeds || ''}
                      onChange={(e) => handleInputChange('annualNeeds', e.target.value)}
                      placeholder={copy("Ex: 50 000")}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="currentAge">{copy("Âge au 1ᵉʳ janvier")}</Label>
                    <Input
                      id="currentAge"
                      type="number"
                      value={data.currentAge || ''}
                      onChange={(e) => handleInputChange('currentAge', e.target.value)}
                      placeholder={copy("Ex: 65")}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="expectedReturn">{copy("Rendement Attendu (%)")}</Label>
                    <Input
                      id="expectedReturn"
                      type="number"
                      step="0.1"
                      value={data.expectedReturn || ''}
                      onChange={(e) => handleInputChange('expectedReturn', e.target.value)}
                      placeholder={copy("Ex: 5.0")}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="inflation">{copy("Taux d'Inflation (%)")}</Label>
                    <Input
                      id="inflation"
                      type="number"
                      step="0.1"
                      value={data.inflationRate || ''}
                      onChange={(e) => handleInputChange('inflationRate', e.target.value)}
                      placeholder={copy("Ex: 2.5")}
                    />
                  </div>
                </div>
              </div>
              
              <Button 
                onClick={calculateOptimalSequence}
                disabled={isCalculating || !Number.isInteger(data.currentAge) || data.currentAge < 18 || data.currentAge > 120 ||
                  [data.celiBalance,data.reerBalance,data.ferrBalance,data.nonRegisteredBalance,data.annualNeeds].some(n=>!Number.isFinite(n) || n<0 || n>1e12) ||
                  data.expectedReturn < -100 || data.expectedReturn > 100}
                className="w-full"
                size="lg"
              >
                {isCalculating ? copy("Calcul en cours...") : copy("Calculer la Séquence Optimale")}
              </Button>
            </CardContent>
          </Card>

          {result && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-green-600" />
                  {copy("Ordre suggéré")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      {copy(result.portfolioLongevity)} {copy("ans")}
                    </div>
                    <div className="text-base text-gray-600">{copy("Longévité du Portefeuille")}</div>
                  </div>
                  
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">
                      {formatCurrency(result.totalTaxPaid)}
                    </div>
                    <div className="text-base text-gray-600">{copy("Impôt estimé sur les retraits cumulés")}</div>
                  </div>
                  
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">
                      {result.riskAnalysis.sequenceOfReturnsRisk.toFixed(1)} %
                    </div>
                    <div className="text-base text-gray-600">{copy("Risque Séquence Rendements")}</div>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <h4 className="font-semibold">{copy("Ordre suggéré :")}</h4>
                  {result.optimalSequence.map((step, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <Badge variant="outline" className="w-8 h-8 rounded-full flex items-center justify-center">
                        {index + 1}
                      </Badge>
                      <span>{copy(step)}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="strategy" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{copy("Ordre suggéré")}</CardTitle>
              <CardDescription>
                {copy("Repères pratiques pour comprendre quel ordre est souvent le plus avantageux.")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-semibold text-green-600">{copy("Après le retrait minimal du FERR")}</h4>
                  
                  <div className="p-4 border border-green-200 rounded-lg">
                    <h5 className="font-medium">{copy("1. CELI en Premier")}</h5>
                    <p className="text-base text-gray-600 mt-1">
                      {copy("Retraits libres d'impôt, aucun impact sur prestations gouvernementales (SV/SRG)")}
                    </p>
                  </div>
                  
                  <div className="p-4 border border-green-200 rounded-lg">
                    <h5 className="font-medium">{copy("2. Comptes Non-Enregistrés")}</h5>
                    <p className="text-base text-gray-600 mt-1">
                      {copy("Gains en capital imposés à 50 % seulement (vs 100 % pour intérêts)")}
                    </p>
                  </div>
                  
                  <div className="p-4 border border-green-200 rounded-lg">
                    <h5 className="font-medium">{copy("3. REER Avant 71 ans")}</h5>
                    <p className="text-base text-gray-600 mt-1">
                      {copy("Cette simulation transfère le solde au FERR à la fin de l’année de vos 71 ans.")}
                    </p>
                  </div>
                  
                  <div className="p-4 border border-green-200 rounded-lg">
                    <h5 className="font-medium">{copy("4. Retraits supplémentaires du FERR")}</h5>
                    <p className="text-base text-gray-600 mt-1">
                      {copy("Le minimum est déjà compté avant les retraits facultatifs.")}
                    </p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <h4 className="font-semibold text-red-600">{copy("Pièges à éviter")}</h4>
                  
                  <div className="p-4 border border-red-200 rounded-lg">
                    <h5 className="font-medium">{copy("Retraits REER/FERR Trop Tôt")}</h5>
                    <p className="text-base text-gray-600 mt-1">
                      {copy("Impôt immédiat + perte de croissance à l'abri de l'impôt")}
                    </p>
                  </div>
                  
                  <div className="p-4 border border-red-200 rounded-lg">
                    <h5 className="font-medium">{copy("Ignorer l'Impact sur SV/SRG")}</h5>
                    <p className="text-base text-gray-600 mt-1">
                      {copy("Revenus élevés peuvent réduire prestations gouvernementales")}
                    </p>
                  </div>
                  
                  <div className="p-4 border border-red-200 rounded-lg">
                    <h5 className="font-medium">{copy("Retraits Importants Années Baissières")}</h5>
                    <p className="text-base text-gray-600 mt-1">
                      {copy("Risque de séquence des rendements - impact permanent sur portefeuille")}
                    </p>
                  </div>
                  
                  <div className="p-4 border border-red-200 rounded-lg">
                    <h5 className="font-medium">{copy("Négliger la Planification Succession")}</h5>
                    <p className="text-base text-gray-600 mt-1">
                      {copy("FERR imposable au décès sauf transfert conjoint/enfants")}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analysis" className="space-y-6">
          {result && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>{copy("Risque des premières années")}</CardTitle>
                  <CardDescription>
                    {copy("Vérifiez si de mauvais rendements en début de retraite pourraient fragiliser votre plan.")}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold mb-3">{copy("Niveau de Risque")}</h4>
                      <div className={`p-4 rounded-lg ${
                        result.riskAnalysis.earlyYearsRisk === 'low' ? 'bg-green-50 border border-green-200' :
                        result.riskAnalysis.earlyYearsRisk === 'medium' ? 'bg-yellow-50 border border-yellow-200' :
                        'bg-red-50 border border-red-200'
                      }`}>
                        <div className="flex items-center gap-2">
                          <Shield className={`h-5 w-5 ${
                            result.riskAnalysis.earlyYearsRisk === 'low' ? 'text-green-600' :
                            result.riskAnalysis.earlyYearsRisk === 'medium' ? 'text-yellow-600' :
                            'text-red-600'
                          }`} />
                          <span className="font-medium">
                            {copy("Risque")} {result.riskAnalysis.earlyYearsRisk === 'low' ? copy("Faible") :
                                   result.riskAnalysis.earlyYearsRisk === 'medium' ? copy("Modéré") : copy("Élevé")}
                          </span>
                        </div>
                        <p className="text-base mt-2">
                          {copy("Risque de séquence des rendements :")} {result.riskAnalysis.sequenceOfReturnsRisk.toFixed(1)} %
                        </p>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-semibold mb-3">{copy("Recommandations")}</h4>
                      <div className="space-y-2">
                        {result.riskAnalysis.recommendations.map((rec, index) => (
                          <div key={index} className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg">
                            <AlertTriangle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                            <span className="text-base">{copy(rec)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>{copy("Projection")}</CardTitle>
                  <CardDescription>
                    {copy("Voyez comment vos comptes pourraient évoluer avec l'ordre suggéré.")}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-base">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left p-2">{copy("Année")}</th>
                          <th className="text-left p-2">{copy("Âge")}</th>
                          <th className="text-left p-2">{copy("CELI")}</th>
                          <th className="text-left p-2">{copy("Non-Enreg.")}</th>
                          <th className="text-left p-2">{copy("REER")}</th>
                          <th className="text-left p-2">{copy("FERR")}</th>
                          <th className="text-left p-2">{copy("Retrait")}</th>
                          <th className="text-left p-2">{copy("Impôt")}</th>
                          <th className="text-left p-2">{copy("Total Restant")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.yearByYearProjection.slice(0, 15).map((year) => (
                          <tr key={year.year} className="border-b hover:bg-gray-50">
                            <td className="p-2">{copy(year.year)}</td>
                            <td className="p-2">{copy(year.age)}</td>
                            <td className="p-2">{formatCurrency(year.celiBalance)}</td>
                            <td className="p-2">{formatCurrency(year.nonRegisteredBalance)}</td>
                            <td className="p-2">{formatCurrency(year.reerBalance)}</td>
                            <td className="p-2">{formatCurrency(year.ferrBalance)}</td>
                            <td className="p-2 font-medium">{formatCurrency(year.withdrawal)}</td>
                            <td className="p-2 text-red-600">{formatCurrency(year.taxPaid)}</td>
                            <td className="p-2 font-bold">{formatCurrency(year.remainingTotal)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  
                  {result.yearByYearProjection.length > 15 && (
                    <p className="text-base text-gray-500 mt-4 text-center">
                      {copy("Affichage des 15 premières années. Projection complète disponible dans le rapport détaillé.")}
                    </p>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        <TabsContent value="education" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{copy("À retenir")}</CardTitle>
              <CardDescription>
                {copy("Les grands principes utiles pour comprendre pourquoi l'ordre des retraits compte.")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h4 className="font-semibold text-lg">{copy("Pourquoi l'ordre des retraits est important")}</h4>
                
                <div className="p-4 bg-blue-50 rounded-lg">
                  <h5 className="font-medium">{copy("Impact Fiscal Différentiel")}</h5>
                  <p className="text-base text-gray-600 mt-2">
                    {copy("Selon le Gouvernement du Canada, les différents types de revenus sont imposés différemment :")}
                  </p>
                  <ul className="text-base text-gray-600 mt-2 space-y-1">
                    <li>• <strong>{copy("CELI :")}</strong> {copy("0% d'impôt sur retraits")}</li>
                    <li>• <strong>{copy("Gains en capital :")}</strong> {copy("50% imposable (taux effectif ~17.5%)")}</li>
                    <li>• <strong>{copy("REER/FERR :")}</strong> {copy("100 % imposable comme revenu ordinaire (~35%)")}</li>
                  </ul>
                </div>
                
                <div className="p-4 bg-yellow-50 rounded-lg">
                  <h5 className="font-medium">{copy("Risque de Séquence des Rendements")}</h5>
                  <p className="text-base text-gray-600 mt-2">
                    {copy("Les mauvais rendements dans les premières années de retraite, combinés aux retraits, peuvent avoir un impact permanent sur la longévité du portefeuille. Une séquence optimisée protège contre ce risque.")}
                  </p>
                </div>
                
                <div className="p-4 bg-green-50 rounded-lg">
                  <h5 className="font-medium">{copy("Prestations Gouvernementales")}</h5>
                  <p className="text-base text-gray-600 mt-2">
                    {copy("Les retraits CELI n'affectent pas vos prestations de Sécurité de la vieillesse (SV) ou Supplément de revenu garanti (SRG), contrairement aux retraits REER/FERR.")}
                  </p>
                </div>
              </div>
              
              <div className="space-y-4">
                <h4 className="font-semibold text-lg">{copy("Règles Gouvernementales Clés")}</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 border rounded-lg">
                    <h5 className="font-medium text-blue-600">{copy("Conversion REER → FERR")}</h5>
                    <p className="text-base text-gray-600 mt-2">
                      {copy("La simulation prévoit un transfert le 31 décembre de l’année de vos 71 ans.")}
                    </p>
                    <p className="text-base text-gray-600 mt-1">
                      <strong>{copy("Retraits minimums :")}</strong> {copy("Commencent l'année suivant la conversion")}
                    </p>
                  </div>
                  
                  <div className="p-4 border rounded-lg">
                    <h5 className="font-medium text-blue-600">{copy("Pourcentages FERR")}</h5>
                    <p className="text-base text-gray-600 mt-2">
                      <strong>{copy("71 ans :")}</strong> 5,28 %
                    </p>
                    <p className="text-base text-gray-600 mt-1">
                      <strong>{copy("80 ans :")}</strong> 6,82 %
                    </p>
                    <p className="text-base text-gray-600 mt-1">
                      <strong>{copy("95 ans ou plus :")}</strong> 20 %
                    </p>
                  </div>
                  
                  <div className="p-4 border rounded-lg">
                    <h5 className="font-medium text-blue-600">{copy("Conjoint plus jeune")}</h5>
                    <p className="text-base text-gray-600 mt-2">
                      {copy("Le choix de l’âge du conjoint se fait à l’ouverture. Cette simulation utilise votre âge.")}
                    </p>
                  </div>
                  
                  <div className="p-4 border rounded-lg">
                    <h5 className="font-medium text-blue-600">{copy("Fractionnement de Revenu")}</h5>
                    <p className="text-base text-gray-600 mt-2">
                      {copy("À partir de 65 ans, vous pouvez fractionner jusqu'à 50% de vos revenus de pension admissibles avec votre conjoint.")}
                    </p>
                  </div>
                </div>
              </div>
              
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  <strong>{copy("À retenir :")}</strong> {copy("L'ordre idéal n'est pas toujours le même pour tout le monde. Servez-vous surtout de ce module pour repérer les bons sujets à discuter avec votre planificateur.")}
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      <NextStepPanel
        title={copy("Prochaine étape")}
        text={copy("Une fois votre ordre de retraits mieux compris, vérifiez comment il s’intègre avec votre FERR, votre RRQ et votre objectif de payer moins d’impôt.")}
        primaryLabel={copy("Préparer mon dossier")}
        primaryHref={copy("/mon-dossier")}
        secondaryLabel={copy("Voir les outils de revenus")}
        secondaryHref={copy("/outils#revenus")}
      />
    </div>
  );
};

export default WithdrawalSequenceModule;


