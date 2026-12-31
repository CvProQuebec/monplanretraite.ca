import { useCalculatorCopy } from '@/features/retirement/translations/calculatorCopy';
// src/components/ui/CELIAPPModule.tsx
/**
 * MODULE CELIAPP - Compte d'Épargne Libre d'Impôt pour l'Achat d'une Première Propriété
 * 
 * Module critique identifié dans l'analyse gouvernementale
 * Implémente les règles officielles du Gouvernement du Canada (2023+)
 * 
 * Fonctionnalités:
 * - Calcul des limites de cotisation (8 000$ annuel, 40 000$ à vie)
 * - Comparaison avec RAP traditionnel
 * - Optimisation fiscale pour premiers acheteurs
 * - Planification des délais d'achat
 * - Intégration avec stratégies immobilières
 * 
 * @author MonPlanRetraite.ca
 * @version 1.0.0 - Implémentation Gouvernementale
 * @date Août 2025
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Calculator, Home, TrendingUp, Info, AlertTriangle, CheckCircle, Calendar, BookOpen, DollarSign } from 'lucide-react';
import { SubscriptionPlan } from '@/types/subscription';

interface CELIAPPAccount {
  id: string;
  name: string;
  currentBalance: number;
  contributionsThisYear: number;
  totalContributions: number;
  openingYear: number;
}

interface CELIAPPCalculation {
  availableContributionRoom: number;
  maxAnnualContribution: number;
  lifetimeLimit: number;
  yearsRemaining: number;
  projectedBalance: number;
  taxSavings: number;
}

interface CELIAPPComparison {
  celiapp: {
    totalSavings: number;
    taxDeduction: number;
    withdrawalFlexibility: string;
    repaymentRequired: boolean;
  };
  rap: {
    totalSavings: number;
    taxDeduction: number;
    withdrawalFlexibility: string;
    repaymentRequired: boolean;
    repaymentPeriod: number;
  };
  recommendation: string;
  advantageCELIAPP: number;
}

interface CELIAPPModuleProps {
  userPlan: SubscriptionPlan;
  onUpgrade?: () => void;
}

export const CELIAPPModule: React.FC<CELIAPPModuleProps> = ({ userPlan, onUpgrade }) => {
  const copy = useCalculatorCopy();
  const [celiappAccounts, setCeliappAccounts] = useState<CELIAPPAccount[]>([]);
  const [userAge, setUserAge] = useState(25);
  const [annualIncome, setAnnualIncome] = useState(60000);
  const [isFirstTimeBuyer, setIsFirstTimeBuyer] = useState(true);
  const [targetPurchaseYear, setTargetPurchaseYear] = useState(2027);
  const [homePrice, setHomePrice] = useState(400000);
  const [downPaymentPercent, setDownPaymentPercent] = useState(10);
  const [currentRRSP, setCurrentRRSP] = useState(25000);
  const [calculations, setCalculations] = useState<CELIAPPCalculation | null>(null);
  const [comparison, setComparison] = useState<CELIAPPComparison | null>(null);
  const [activeTab, setActiveTab] = useState('calculator');

  // Constantes officielles CELIAPP
  const CELIAPP_ANNUAL_LIMIT = 8000; // 2025
  const CELIAPP_LIFETIME_LIMIT = 40000;
  const CELIAPP_MAX_PARTICIPATION_YEARS = 15;
  const CELIAPP_MAX_AGE = 71;
  const RAP_LIMIT = 60000; // Par conjoint

  // Accès selon le plan
  const hasFullAccess = userPlan === 'professional' || userPlan === 'expert';
  const hasAdvancedFeatures = userPlan === 'expert';

  useEffect(() => {
    // Initialiser avec un compte CELIAPP par défaut si premier acheteur
    if (isFirstTimeBuyer) {
      setCeliappAccounts([
        { 
          id: '1', 
          name: 'CELIAPP Principal', 
          currentBalance: 5000, 
          contributionsThisYear: 5000,
          totalContributions: 5000,
          openingYear: 2024 
        }
      ]);
    }
  }, [isFirstTimeBuyer]);

  const addCELIAPPAccount = () => {
    const newAccount: CELIAPPAccount = {
      id: Date.now().toString(),
      name: `CELIAPP ${celiappAccounts.length + 1}`,
      currentBalance: 0,
      contributionsThisYear: 0,
      totalContributions: 0,
      openingYear: 2025
    };
    setCeliappAccounts([...celiappAccounts, newAccount]);
  };

  const updateCELIAPPAccount = (id: string, field: keyof CELIAPPAccount, value: any) => {
    setCeliappAccounts(celiappAccounts.map(account => 
      account.id === id ? { ...account, [field]: value } : account
    ));
  };

  const removeCELIAPPAccount = (id: string) => {
    setCeliappAccounts(celiappAccounts.filter(account => account.id !== id));
  };

  const calculateCELIAPP = () => {
    const currentYear = 2025;
    const totalContributions = celiappAccounts.reduce((sum, account) => sum + account.totalContributions, 0);
    const totalBalance = celiappAccounts.reduce((sum, account) => sum + account.currentBalance, 0);
    
    const availableContributionRoom = Math.max(0, CELIAPP_LIFETIME_LIMIT - totalContributions);
    const yearsToTarget = Math.max(0, targetPurchaseYear - currentYear);
    const maxPossibleContributions = Math.min(
      availableContributionRoom,
      yearsToTarget * CELIAPP_ANNUAL_LIMIT
    );
    
    // Projection avec croissance de 5% annuelle
    const projectedBalance = totalBalance * Math.pow(1.05, yearsToTarget) + 
      (maxPossibleContributions * ((Math.pow(1.05, yearsToTarget) - 1) / 0.05));
    
    const taxRate = annualIncome > 50000 ? 0.35 : 0.25;
    const taxSavings = maxPossibleContributions * taxRate;

    const newCalculations: CELIAPPCalculation = {
      availableContributionRoom,
      maxAnnualContribution: CELIAPP_ANNUAL_LIMIT,
      lifetimeLimit: CELIAPP_LIFETIME_LIMIT,
      yearsRemaining: Math.max(0, CELIAPP_MAX_PARTICIPATION_YEARS - (currentYear - Math.min(...celiappAccounts.map(a => a.openingYear)))),
      projectedBalance,
      taxSavings
    };

    setCalculations(newCalculations);
    calculateComparison(newCalculations, totalBalance);
  };

  const calculateComparison = (celiappCalc: CELIAPPCalculation, currentCELIAPPBalance: number) => {
    const downPaymentNeeded = homePrice * (downPaymentPercent / 100);
    const taxRate = annualIncome > 50000 ? 0.35 : 0.25;
    
    // Stratégie CELIAPP
    const celiappWithdrawal = Math.min(celiappCalc.projectedBalance, downPaymentNeeded);
    const celiappTaxDeduction = Math.min(celiappCalc.availableContributionRoom, downPaymentNeeded) * taxRate;
    
    // Stratégie RAP
    const rapWithdrawal = Math.min(currentRRSP, RAP_LIMIT, downPaymentNeeded);
    const rapTaxDeduction = 0; // Pas de déduction supplémentaire pour RAP
    const rapRepaymentPeriod = 15; // 15 ans pour rembourser
    const rapAnnualRepayment = rapWithdrawal / rapRepaymentPeriod;
    
    const advantageCELIAPP = celiappTaxDeduction + (rapAnnualRepayment * 10); // Valeur du non-remboursement sur 10 ans
    
    let recommendation = '';
    if (celiappWithdrawal >= downPaymentNeeded * 0.8) {
      recommendation = 'CELIAPP RECOMMANDÉ: Couvre la majorité de votre mise de fonds avec avantages fiscaux supérieurs';
    } else if (rapWithdrawal >= downPaymentNeeded * 0.8) {
      recommendation = 'STRATÉGIE MIXTE: Utilisez CELIAPP + RAP pour maximiser votre mise de fonds';
    } else {
      recommendation = 'PLANIFICATION REQUISE: Augmentez votre épargne ou reportez l\'achat pour optimiser les avantages';
    }

    const newComparison: CELIAPPComparison = {
      celiapp: {
        totalSavings: celiappWithdrawal,
        taxDeduction: celiappTaxDeduction,
        withdrawalFlexibility: 'Retrait libre sans remboursement',
        repaymentRequired: false
      },
      rap: {
        totalSavings: rapWithdrawal,
        taxDeduction: rapTaxDeduction,
        withdrawalFlexibility: 'Retrait temporaire avec remboursement obligatoire',
        repaymentRequired: true,
        repaymentPeriod: rapRepaymentPeriod
      },
      recommendation,
      advantageCELIAPP
    };

    setComparison(newComparison);
  };

  if (!hasFullAccess) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Home className="h-5 w-5" />
            {copy("CELIAPP - Première Propriété")}
            <Badge variant="secondary">{copy("NOUVEAU 2023")}</Badge>
          </CardTitle>
          <CardDescription>
            {copy("Module gouvernemental pour optimiser votre stratégie d'achat de première propriété")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              {copy("Ce module avancé nécessite un plan Professionnel ou Expert pour accéder aux calculs CELIAPP complets, comparaisons avec RAP et stratégies d'optimisation immobilière.")}
            </AlertDescription>
          </Alert>
          <div className="mt-4">
            <Button onClick={onUpgrade} className="w-full">
              {copy("Mettre à niveau pour accéder au module CELIAPP")}
            </Button>
          </div>
          <p className="mt-6 text-sm leading-6" style={{ color: '#64748b' }}>
            {copy("Ces outils sont fournis à titre éducatif uniquement et ne constituent pas des conseils financiers, fiscaux ou juridiques. Les projections sont basées sur des hypothèses et ne garantissent pas les résultats futurs. Consultez un planificateur financier agréé pour des conseils adaptés à votre situation.")}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="w-full space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Home className="h-5 w-5" />
            {copy("CELIAPP - Première Propriété")}
            <Badge variant="secondary">{copy("GOUVERNEMENT DU CANADA 2023+")}</Badge>
          </CardTitle>
          <CardDescription>
            {copy("Voyez comment le CELIAPP peut vous aider à préparer une mise de fonds plus efficacement.")}
          </CardDescription>
        </CardHeader>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="calculator">{copy("Mes chiffres")}</TabsTrigger>
          <TabsTrigger value="comparison">{copy("CELIAPP ou RAP")}</TabsTrigger>
          <TabsTrigger value="strategy">{copy("Plan suggéré")}</TabsTrigger>
          <TabsTrigger value="education">{copy("Guide")}</TabsTrigger>
        </TabsList>

        <TabsContent value="calculator" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{copy("Votre projet d'achat")}</CardTitle>
              <CardDescription>
                {copy("Entrez vos renseignements de base pour voir ce que le CELIAPP pourrait vous apporter.")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="userAge">{copy("Votre âge")}</Label>
                  <Input
                    id="userAge"
                    type="number"
                    value={userAge}
                    onChange={(e) => setUserAge(Number(e.target.value))}
                    min={18}
                    max={71}
                  />
                </div>
                <div>
                  <Label htmlFor="annualIncome">{copy("Revenu annuel")}</Label>
                  <Input
                    id="annualIncome"
                    type="number"
                    value={annualIncome}
                    onChange={(e) => setAnnualIncome(Number(e.target.value))}
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="isFirstTimeBuyer"
                    checked={isFirstTimeBuyer}
                    onChange={(e) => setIsFirstTimeBuyer(e.target.checked)}
                    aria-label={copy("Premier acheteur")}
                  />
                  <Label htmlFor="isFirstTimeBuyer">{copy("Premier acheteur")}</Label>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="homePrice">{copy("Prix de la propriété visée")}</Label>
                  <Input
                    id="homePrice"
                    type="number"
                    value={homePrice}
                    onChange={(e) => setHomePrice(Number(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="downPaymentPercent">{copy("Mise de fonds (%)")}</Label>
                  <Input
                    id="downPaymentPercent"
                    type="number"
                    value={downPaymentPercent}
                    onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
                    min={5}
                    max={25}
                  />
                </div>
                <div>
                  <Label htmlFor="targetPurchaseYear">{copy("Année d'achat prévue")}</Label>
                  <Input
                    id="targetPurchaseYear"
                    type="number"
                    value={targetPurchaseYear}
                    onChange={(e) => setTargetPurchaseYear(Number(e.target.value))}
                    min={2025}
                    max={2035}
                  />
                </div>
              </div>

              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h3 className="font-semibold mb-2">{copy("Mise de fonds requise")}</h3>
                <p className="text-2xl font-bold text-blue-600">
                  {(homePrice * (downPaymentPercent / 100)).toLocaleString('fr-CA', { style: 'currency', currency: 'CAD' })}
                </p>
              </div>
            </CardContent>
          </Card>

          {isFirstTimeBuyer && (
            <Card>
              <CardHeader>
                <CardTitle>{copy("Vos Comptes CELIAPP")}</CardTitle>
                <CardDescription>
                  {copy("Ajoutez vos comptes pour voir votre marge de cotisation et votre solde projeté.")}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {celiappAccounts.map((account) => (
                  <div key={account.id} className="grid grid-cols-1 md:grid-cols-5 gap-4 p-4 border rounded-lg">
                    <div>
                      <Label>{copy("Nom du compte")}</Label>
                      <Input
                        value={account.name}
                        onChange={(e) => updateCELIAPPAccount(account.id, 'name', e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>{copy("Solde actuel")}</Label>
                      <Input
                        type="number"
                        value={account.currentBalance}
                        onChange={(e) => updateCELIAPPAccount(account.id, 'currentBalance', Number(e.target.value))}
                      />
                    </div>
                    <div>
                      <Label>{copy("Cotisations 2025")}</Label>
                      <Input
                        type="number"
                        value={account.contributionsThisYear}
                        onChange={(e) => updateCELIAPPAccount(account.id, 'contributionsThisYear', Number(e.target.value))}
                        max={CELIAPP_ANNUAL_LIMIT}
                      />
                    </div>
                    <div>
                      <Label>{copy("Année d'ouverture")}</Label>
                      <Input
                        type="number"
                        value={account.openingYear}
                        onChange={(e) => updateCELIAPPAccount(account.id, 'openingYear', Number(e.target.value))}
                        min={2023}
                        max={2025}
                      />
                    </div>
                    <div className="flex items-end">
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => removeCELIAPPAccount(account.id)}
                      >
                        {copy("Supprimer")}
                      </Button>
                    </div>
                  </div>
                ))}
                
                <div className="flex gap-2">
                  <Button onClick={addCELIAPPAccount} variant="outline">
                    {copy("Ajouter un CELIAPP")}
                  </Button>
                  <Button onClick={calculateCELIAPP} className="flex items-center gap-2">
                    <Calculator className="h-4 w-4" />
                    {copy("Voir le résultat")}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {calculations && (
            <Card>
              <CardHeader>
                <CardTitle>{copy("Résultats CELIAPP")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 border rounded-lg">
                    <Label>{copy("Droits de cotisation disponibles")}</Label>
                    <p className="text-2xl font-bold text-green-600">
                      {calculations.availableContributionRoom.toLocaleString('fr-CA', { style: 'currency', currency: 'CAD' })}
                    </p>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <Label>{copy("Solde projeté à l'achat")}</Label>
                    <p className="text-2xl font-bold text-blue-600">
                      {calculations.projectedBalance.toLocaleString('fr-CA', { style: 'currency', currency: 'CAD' })}
                    </p>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <Label>{copy("Économies d'impôt estimées")}</Label>
                    <p className="text-2xl font-bold text-purple-600">
                      {calculations.taxSavings.toLocaleString('fr-CA', { style: 'currency', currency: 'CAD' })}
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  <Label>{copy("Utilisation du plafond à vie")}</Label>
                  <Progress 
                    value={(celiappAccounts.reduce((sum, acc) => sum + acc.totalContributions, 0) / CELIAPP_LIFETIME_LIMIT) * 100} 
                    className="w-full"
                  />
                  <p className="text-sm text-gray-600">
                    {celiappAccounts.reduce((sum, acc) => sum + acc.totalContributions, 0).toLocaleString('fr-CA', { style: 'currency', currency: 'CAD' })} / {CELIAPP_LIFETIME_LIMIT.toLocaleString('fr-CA', { style: 'currency', currency: 'CAD' })}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="comparison" className="space-y-4">
          {comparison ? (
            <>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    {copy("CELIAPP ou RAP")}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-4 border rounded-lg bg-green-50">
                      <h3 className="font-semibold text-lg mb-3 text-green-800">{copy("CELIAPP (Nouveau)")}</h3>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>{copy("Montant disponible:")}</span>
                          <span className="font-semibold">
                            {comparison.celiapp.totalSavings.toLocaleString('fr-CA', { style: 'currency', currency: 'CAD' })}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>{copy("Déduction fiscale:")}</span>
                          <span className="text-green-600">
                            +{comparison.celiapp.taxDeduction.toLocaleString('fr-CA', { style: 'currency', currency: 'CAD' })}
                          </span>
                        </div>
                        <div className="text-sm text-gray-600">
                          <p><strong>{copy("Flexibilité:")}</strong> {copy(comparison.celiapp.withdrawalFlexibility)}</p>
                          <p><strong>{copy("Remboursement:")}</strong> {comparison.celiapp.repaymentRequired ? copy("Requis") : copy("Aucun")}</p>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 border rounded-lg">
                      <h3 className="font-semibold text-lg mb-3">{copy("RAP (Traditionnel)")}</h3>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>{copy("Montant disponible:")}</span>
                          <span className="font-semibold">
                            {comparison.rap.totalSavings.toLocaleString('fr-CA', { style: 'currency', currency: 'CAD' })}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>{copy("Déduction fiscale:")}</span>
                          <span className="text-gray-600">
                            {comparison.rap.taxDeduction.toLocaleString('fr-CA', { style: 'currency', currency: 'CAD' })}
                          </span>
                        </div>
                        <div className="text-sm text-gray-600">
                          <p><strong>{copy("Flexibilité:")}</strong> {copy(comparison.rap.withdrawalFlexibility)}</p>
                          <p><strong>{copy("Remboursement:")}</strong> {copy(comparison.rap.repaymentPeriod)} {copy("ans")}</p>
                          <p><strong>{copy("Paiement annuel:")}</strong> {(comparison.rap.totalSavings / comparison.rap.repaymentPeriod).toLocaleString('fr-CA', { style: 'currency', currency: 'CAD' })}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <Alert className="mt-6">
                    <CheckCircle className="h-4 w-4" />
                    <AlertDescription>
                      <strong>{copy("Repère simple :")}</strong> {copy(comparison.recommendation)}
                    </AlertDescription>
                  </Alert>

                  <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <h3 className="font-semibold text-lg text-blue-800 mb-2">{copy("Avantage CELIAPP")}</h3>
                    <p className="text-3xl font-bold text-blue-600">
                      {comparison.advantageCELIAPP.toLocaleString('fr-CA', { style: 'currency', currency: 'CAD' })}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      {copy("Différence estimée par rapport au RAP")}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
              <CardTitle>{copy("Comparer les deux options")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse border border-gray-300">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="border border-gray-300 p-3 text-left">{copy("Critère")}</th>
                          <th className="border border-gray-300 p-3 text-center">{copy("CELIAPP")}</th>
                          <th className="border border-gray-300 p-3 text-center">{copy("RAP")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="border border-gray-300 p-3 font-semibold">{copy("Limite de retrait")}</td>
                          <td className="border border-gray-300 p-3 text-center">{copy("40 000$ (à vie)")}</td>
                          <td className="border border-gray-300 p-3 text-center">{copy("60 000$ (par conjoint)")}</td>
                        </tr>
                        <tr>
                          <td className="border border-gray-300 p-3 font-semibold">{copy("Déduction fiscale")}</td>
                          <td className="border border-gray-300 p-3 text-center text-green-600">{copy("✓ Oui")}</td>
                          <td className="border border-gray-300 p-3 text-center text-red-600">{copy("✗ Non")}</td>
                        </tr>
                        <tr>
                          <td className="border border-gray-300 p-3 font-semibold">{copy("Remboursement obligatoire")}</td>
                          <td className="border border-gray-300 p-3 text-center text-green-600">{copy("✗ Non")}</td>
                          <td className="border border-gray-300 p-3 text-center text-red-600">{copy("✓ 15 ans")}</td>
                        </tr>
                        <tr>
                          <td className="border border-gray-300 p-3 font-semibold">{copy("Croissance libre d'impôt")}</td>
                          <td className="border border-gray-300 p-3 text-center text-green-600">{copy("✓ Oui")}</td>
                          <td className="border border-gray-300 p-3 text-center text-green-600">{copy("✓ Oui")}</td>
                        </tr>
                        <tr>
                          <td className="border border-gray-300 p-3 font-semibold">{copy("Pénalité si non-remboursé")}</td>
                          <td className="border border-gray-300 p-3 text-center text-green-600">{copy("✗ Aucune")}</td>
                          <td className="border border-gray-300 p-3 text-center text-red-600">{copy("✓ Imposable")}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-gray-600">{copy("Commencez par entrer vos chiffres pour voir quelle option semble la plus avantageuse.")}</p>
                <Button onClick={() => setActiveTab('calculator')} className="mt-4">
                  {copy("Aller à mes chiffres")}
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="strategy" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                {copy("Plan d'épargne suggéré")}
              </CardTitle>
              <CardDescription>
                {copy("Quelques repères simples pour tirer le meilleur du CELIAPP selon votre horizon.")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {calculations ? (
                <div className="space-y-4">
                  <div className="p-4 border rounded-lg bg-yellow-50">
                    <h3 className="font-semibold mb-2">{copy("Plan suggéré")}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">{copy("Cotisation annuelle optimale:")}</p>
                        <p className="text-xl font-bold">
                          {Math.min(CELIAPP_ANNUAL_LIMIT, calculations.availableContributionRoom / Math.max(1, targetPurchaseYear - 2025)).toLocaleString('fr-CA', { style: 'currency', currency: 'CAD' })}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">{copy("Économie fiscale annuelle:")}</p>
                        <p className="text-xl font-bold text-green-600">
                          {(Math.min(CELIAPP_ANNUAL_LIMIT, calculations.availableContributionRoom / Math.max(1, targetPurchaseYear - 2025)) * (annualIncome > 50000 ? 0.35 : 0.25)).toLocaleString('fr-CA', { style: 'currency', currency: 'CAD' })}
                        </p>
                      </div>
                    </div>
                  </div>

                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      <strong>{copy("À retenir :")}</strong> {copy("Quand vous êtes admissible, le CELIAPP mérite souvent d'être regardé en premier avant les autres comptes pour une mise de fonds.")}
                    </AlertDescription>
                  </Alert>

                  <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                    <h3 className="mb-2 text-base font-semibold text-blue-900">{copy("Conseil stratégique")}</h3>
                    <p className="text-base leading-relaxed text-blue-900">
                      {copy("Ouvrez le CELIAPP dès 18 ans pour démarrer l'horloge des 15 ans, même si vous n'y cotisez pas immédiatement. Le délai de 15 ans commence à l'ouverture du compte, pas à la première cotisation.")}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    <div className="p-4 border rounded-lg">
                      <h4 className="font-semibold mb-2">{copy("Si l'achat est proche (1 à 3 ans)")}</h4>
                      <ul className="text-sm space-y-1">
                        <li>{copy("• Maximiser cotisations annuelles CELIAPP")}</li>
                        <li>{copy("• Placements conservateurs (CPG, obligations)")}</li>
                        <li>{copy("• Éviter volatilité avant achat")}</li>
                      </ul>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <h4 className="font-semibold mb-2">{copy("Si l'achat est plus loin (4 ans et plus)")}</h4>
                      <ul className="text-sm space-y-1">
                        <li>{copy("• Diversification avec fonds équilibrés")}</li>
                        <li>{copy("• Croissance potentielle plus élevée")}</li>
                        <li>{copy("• Réajustement progressif vers conservateur")}</li>
                      </ul>
                    </div>
                  </div>

                  {hasAdvancedFeatures && (
                    <div className="mt-4 p-4 bg-purple-50 border border-purple-200 rounded-lg">
                      <h3 className="font-semibold text-purple-800 mb-2">{copy("Pour aller plus loin")}</h3>
                      <div className="space-y-2 text-sm">
                        <p>• <strong>{copy("Fractionnement familial:")}</strong> {copy("Considérez ouvrir CELIAPP pour conjoint éligible")}</p>
                        <p>• <strong>{copy("Optimisation fiscale:")}</strong> {copy("Coordonnez avec REER pour maximiser déductions")}</p>
                        <p>• <strong>{copy("Planification succession:")}</strong> {copy("CELIAPP non imposable au décès")}</p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-8 text-center">
                    <p className="text-gray-600">{copy("Commencez par entrer vos chiffres pour voir le plan suggéré.")}</p>
                    <Button onClick={() => setActiveTab('calculator')} className="mt-4">
                      {copy("Aller à mes chiffres")}
                    </Button>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="education" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                {copy("Guide CELIAPP")}
              </CardTitle>
              <CardDescription>
                {copy("Les règles essentielles à connaître avant d'utiliser ce compte.")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">{copy("Qu'est-ce que le CELIAPP?")}</h3>
                  <div className="space-y-2 text-sm">
                    <p>{copy("Le Compte d'épargne libre d'impôt pour l'achat d'une première propriété (CELIAPP) est un nouveau véhicule d'épargne enregistré introduit par le gouvernement du Canada en 2023.")}</p>
                    <p><strong>{copy("Avantages uniques:")}</strong></p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>{copy("Déduction fiscale sur les cotisations (comme REER)")}</li>
                      <li>{copy("Croissance libre d'impôt (comme CELI)")}</li>
                      <li>{copy("Retraits libres d'impôt pour achat de première propriété")}</li>
                      <li>{copy("Aucun remboursement requis")}</li>
                    </ul>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">{copy("Limites et Règles")}</h3>
                  <div className="space-y-2 text-sm">
                    <p><strong>{copy("Limites de cotisation:")}</strong></p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>{copy("8 000$ par année (2025)")}</li>
                      <li>{copy("40 000$ maximum à vie")}</li>
                      <li>{copy("Période de participation: 15 ans maximum")}</li>
                      <li>{copy("Report des droits inutilisés : 1 an seulement (non cumulable)")}</li>
                      <li>{copy("Âge limite: 71 ans")}</li>
                    </ul>
                    <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-base leading-relaxed text-blue-900">
                      {copy("Contrairement au CELI, les droits de cotisation CELIAPP non utilisés ne s'accumulent pas indéfiniment. Vous ne pouvez reporter que l'espace inutilisé d'une seule année antérieure.")}
                    </div>
                    <p><strong>{copy("Conditions d'admissibilité:")}</strong></p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>{copy("Résident canadien âgé de 18 ans ou plus")}</li>
                      <li>{copy("Premier acheteur (aucune propriété dans les 4 dernières années)")}</li>
                      <li>{copy("Achat au Canada seulement")}</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h3 className="font-semibold text-blue-800 mb-2">{copy("Comparaison avec autres programmes")}</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-2">{copy("Programme")}</th>
                        <th className="text-left p-2">{copy("Limite")}</th>
                        <th className="text-left p-2">{copy("Déduction")}</th>
                        <th className="text-left p-2">{copy("Remboursement")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b">
                        <td className="p-2 font-semibold">{copy("CELIAPP")}</td>
                        <td className="p-2">40 000$</td>
                        <td className="p-2 text-green-600">{copy("✓ Oui")}</td>
                        <td className="p-2 text-green-600">{copy("✗ Non")}</td>
                      </tr>
                      <tr className="border-b">
                        <td className="p-2">{copy("RAP")}</td>
                        <td className="p-2">60 000$</td>
                        <td className="p-2 text-red-600">{copy("✗ Non")}</td>
                        <td className="p-2 text-red-600">{copy("✓ 15 ans")}</td>
                      </tr>
                      <tr>
                        <td className="p-2">{copy("CELI")}</td>
                        <td className="p-2">{copy("Selon droits")}</td>
                        <td className="p-2 text-red-600">{copy("✗ Non")}</td>
                        <td className="p-2 text-green-600">{copy("✗ Non")}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold text-lg">{copy("Questions Fréquentes")}</h3>
                <div className="space-y-3">
                  <div className="p-3 border rounded-lg">
                    <h4 className="font-semibold text-sm">{copy("Puis-je utiliser CELIAPP et RAP ensemble?")}</h4>
                    <p className="text-sm text-gray-600 mt-1">
                      {copy("Oui! Vous pouvez combiner les deux programmes pour maximiser votre mise de fonds. C'est souvent la stratégie optimale.")}
                    </p>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <h4 className="font-semibold text-sm">{copy("Que se passe-t-il si je n'achète pas de propriété?")}</h4>
                    <p className="text-sm text-gray-600 mt-1">
                      {copy("Vous avez 15 ans pour utiliser les fonds. Sinon, le CELIAPP doit être fermé et les fonds transférés vers REER/FERR ou retirés (imposables).")}
                    </p>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <h4 className="font-semibold text-sm">{copy("Puis-je cotiser après avoir acheté une propriété?")}</h4>
                    <p className="text-sm text-gray-600 mt-1">
                      {copy("Non, le CELIAPP doit être fermé l'année suivant votre premier retrait admissible pour l'achat d'une propriété.")}
                    </p>
                  </div>
                </div>
              </div>

              <Alert>
                <DollarSign className="h-4 w-4" />
                <AlertDescription>
                  <strong>{copy("À retenir :")}</strong> {copy("Pour beaucoup de premiers acheteurs, le CELIAPP est l'un des premiers comptes à considérer parce qu'il combine déduction fiscale et retrait admissible non imposable.")}
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      <p className="text-sm leading-6" style={{ color: '#64748b' }}>
        {copy("Ces outils sont fournis à titre éducatif uniquement et ne constituent pas des conseils financiers, fiscaux ou juridiques. Les projections sont basées sur des hypothèses et ne garantissent pas les résultats futurs. Consultez un planificateur financier agréé pour des conseils adaptés à votre situation.")}
      </p>
    </div>
  );
};
