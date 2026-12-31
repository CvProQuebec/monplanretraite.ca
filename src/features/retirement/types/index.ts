// ===== INDEX DES TYPES RETIREMENT =====
// Export centralisé de tous les types

// Types de base (existants) - exports sélectifs pour éviter les conflits
export type { CPPData, CPPCalculationResult, CPPParameters } from './cpp';

// Nouveaux types pour l'emploi précaire
export type * from './employment-status';

// Types principaux étendus pour inclure l'emploi précaire
export interface UserData {
  personal: PersonalData;
  retirement: RetirementData;
  savings: SavingsData;
  cashflow: CashflowData;
  advancedExpenses?: AdvancedExpensesData;
  /** Données saisonnières (compatibilité UI existante) */
  seasonalExpenses?: any;
  employmentStatus?: EmploymentStatusData; // NOUVEAU
}

export interface PersonalData {
  anneesResidenceCanada1?: number;
  anneesResidenceCanada2?: number;
  prenom1: string;
  prenom2: string;
  naissance1: string;
  naissance2: string;
  sexe1: 'M' | 'F';
  sexe2: 'M' | 'F';
  salaire1: number;
  salaire2: number;
  
  // Champs existants étendus
  statutProfessionnel1?: 'actif' | 'retraite';
  statutProfessionnel2?: 'actif' | 'retraite';
  ageRetraiteSouhaite1?: number;
  ageRetraiteSouhaite2?: number;
  depensesRetraite?: number;
  depensesMensuelles?: number;
  depensesAnnuelles?: number;
  
  // Champs manquants pour compatibilité
  nom1?: string;
  nom2?: string;
  situationFamiliale?: string;
  statutMatrimonial?: string;
  enfants?: boolean;
  nombreEnfants?: number;
  province?: string;
  province1?: string;
  province2?: string;

  // Optionnels: Informations pour CPM2014 et projections (alignés avec src/types/index.ts)
  etatSante?: 'excellent' | 'tresbon' | 'bon' | 'moyen' | 'fragile';
  modeVieActif?: 'sedentaire' | 'legerementActif' | 'modere' | 'actif' | 'tresActif';
  toleranceRisque?: 'conservateur' | 'modere' | 'equilibre' | 'dynamique' | 'agressif';
  horizonInvestissement?: 'court' | 'moyen' | 'long' | 'retraite';
  inflationPersonnalisee?: number;
  rendementPersonnalise?: number;

  // Optionnels: Informations pour le conseiller intelligent
  experienceFinanciere?: 'debutant' | 'intermediaire' | 'experimente' | 'expert';
  objectifPrincipal?: 'epargne' | 'retraite' | 'investissement' | 'dettes' | 'urgence' | 'fiscalite';
  tempsDisponible?: 'tres-limite' | 'limite' | 'modere' | 'disponible';
  toleranceRisqueInvestissement?: 'tres-conservateur' | 'conservateur' | 'equilibre' | 'dynamique' | 'agressif';
  // Variantes suffixées par personne (alignées avec l'UI avancée)
  toleranceRisqueInvestissement1?: 'tres-conservateur' | 'conservateur' | 'equilibre' | 'dynamique' | 'agressif';
  toleranceRisqueInvestissement2?: 'tres-conservateur' | 'conservateur' | 'equilibre' | 'dynamique' | 'agressif';
  experienceFinanciere1?: 'debutant' | 'intermediaire' | 'experimente' | 'expert';
  experienceFinanciere2?: 'debutant' | 'intermediaire' | 'experimente' | 'expert';

  // Santé / style de vie (par personne)
  etatSante1?: 'excellent' | 'tresbon' | 'bon' | 'moyen' | 'fragile';
  etatSante2?: 'excellent' | 'tresbon' | 'bon' | 'moyen' | 'fragile';
  modeVieActif1?: 'actif' | 'sedentaire' | 'legerementActif' | 'modere' | 'tresActif';
  modeVieActif2?: 'actif' | 'sedentaire' | 'legerementActif' | 'modere' | 'tresActif';
  smokingStatus1?: string;
  smokingStatus2?: string;
  yearsQuitSmoking1?: number;
  yearsQuitSmoking2?: number;
  height1?: number;
  height2?: number;
  weight1?: number;
  weight2?: number;
  physicalActivity1?: string;
  physicalActivity2?: string;
  chronicConditions1?: string[];
  chronicConditions2?: string[];

  // Facteurs environnementaux (par personne)
  livingEnvironment1?: string;
  livingEnvironment2?: string;
  housingType1?: string;
  housingType2?: string;
  familyComposition1?: string;
  familyComposition2?: string;
  distanceToSpecializedCare1?: number;
  distanceToSpecializedCare2?: number;
  waterQuality1?: string;
  waterQuality2?: string;
  airQuality1?: string;
  airQuality2?: string;
  noiseLevel1?: string;
  noiseLevel2?: string;
  accessToGreenSpaces1?: string;
  accessToGreenSpaces2?: string;
  transportAccess1?: string;
  transportAccess2?: string;
  communitySupport1?: string;
  communitySupport2?: string;
  crimeRate1?: string;
  crimeRate2?: string;
  climateStressors1?: string[];
  climateStressors2?: string[];
  
  // NOUVEAUX: Informations d'emploi détaillées
  secteurActivite1?: string;
  secteurActivite2?: string;
  niveauCompetences1?: 'debutant' | 'intermediaire' | 'expert' | 'specialise';
  niveauCompetences2?: 'debutant' | 'intermediaire' | 'expert' | 'specialise';
  regionEconomique?: string;
  tauxChomageRegional?: number;
  
  // NOUVEAUX: Emplois saisonniers
  seasonalJobs1?: SeasonalJob[];
  seasonalJobs2?: SeasonalJob[];
  
  // NOUVEAUX: Revenus unifiés
  unifiedIncome1?: IncomeEntry[];
  unifiedIncome2?: IncomeEntry[];
  
  // Champs de revenus détaillés
  assuranceEmploi1?: number;
  assuranceEmploi2?: number;
  rentesViageres1?: number;
  rentesViageres2?: number;
  autresRevenus1?: number;
  autresRevenus2?: number;
  
  // Champs d'investissements
  soldeREER1?: number;
  dateREER1?: string;
  soldeCELI1?: number;
  dateCELI1?: string;
  soldeCRI1?: number;
  dateCRI1?: string;
  soldeREER2?: number;
  dateREER2?: string;
  soldeCELI2?: number;
  dateCELI2?: string;
  soldeCRI2?: number;
  dateCRI2?: string;
  
  // Compatibilité UI
  typeRevenu1?: string;
  typeEmploi1?: string;
}

export interface RetirementData {
  rregopTypeRegime1?: string;
  rregopAnneesServiceCalcul1?: number;
  rregopSalaireActuel1?: number;
  rregopAgePleineRente1?: number;
  rregopMontantPleineRente1?: number;
  rregopCoordinationRRQ1?: number;
  rregopIndexation1?: number;
  rregopRenteConjointSurvivant1?: number;
  rregopMembre2?: string;
  rregopAnnees2?: number;
  rregopTypeRegime2?: string;
  rregopAnneesServiceCalcul2?: number;
  rregopSalaireActuel2?: number;
  rregopAgePleineRente2?: number;
  rregopMontantPleineRente2?: number;
  rregopCoordinationRRQ2?: number;
  rregopIndexation2?: number;
  rregopRenteConjointSurvivant2?: number;
  srgEligibilite1?: boolean;
  rrqAgeActuel1: number;
  rrqMontantActuel1: number;
  rrqMontant70_1: number;
  esperanceVie1: number;
  rrqAgeActuel2: number;
  rrqMontantActuel2: number;
  rrqMontant70_2: number;
  esperanceVie2: number;
  rregopMembre1: string;
  rregopAnnees1: number;
  pensionPrivee1: number;
  pensionPrivee2: number;
  
  // Champs pour la Sécurité de la vieillesse
  svMontant1?: number;
  svMontant2?: number;
  svRevenus1?: number;
  svRevenus2?: number;
  svAgeDebut1?: number;
  svAgeDebut2?: number;
  
  // Champs pour la gestion biannuelle SV
  svBiannual1?: {
    annee: number;
    periode1: {
      dateDebut: string;
      dateFin: string;
      montant: number;
    };
    periode2: {
      dateDebut: string;
      dateFin: string;
      montant: number;
    };
    raisonAjustement?: string;
    revenus_annee_precedente?: number;
  };
  svBiannual2?: {
    annee: number;
    periode1: {
      dateDebut: string;
      dateFin: string;
      montant: number;
    };
    periode2: {
      dateDebut: string;
      dateFin: string;
      montant: number;
    };
    raisonAjustement?: string;
    revenus_annee_precedente?: number;
  };
  
  // Propriétés existantes
  revenusTempsPartiel1?: number;
  revenusTempsPartiel2?: number;
  
  // Rentes privées détaillées
  privatePensions1?: PrivatePension[];
  privatePensions2?: PrivatePension[];
}

export interface SavingsData {
  reer1: number;
  reer2: number;
  celi1: number;
  celi2: number;
  placements1: number;
  placements2: number;
  epargne1: number;
  epargne2: number;
  cri1: number;
  cri2: number;
  residenceValeur: number;
  residenceHypotheque: number;
  /** Paiement hypothécaire mensuel (source de vérité pour Cashflow/logement.hypotheque) */
  residencePaiementHypothecaireMensuel?: number;
  /** Taxes municipales annuelles (source de vérité → mensualisée dans Cashflow/logement.taxesMunicipales) */
  residenceTaxesMunicipalesAnnuelles?: number;
  /** Assurance habitation annuelle (source de vérité → mensualisée dans Cashflow/logement.assuranceHabitation) */
  residenceAssuranceHabitationAnnuelle?: number;

  /** Valeur estimée des propriétés locatives (optionnel) */
  locative1Valeur?: number;
  locative2Valeur?: number;
  locative3Valeur?: number;
  /** Hypothèques restantes des propriétés locatives (optionnel) */
  locative1Hypotheque?: number;
  locative2Hypotheque?: number;
  locative3Hypotheque?: number;

  // Champs optionnels additionnels pour UI
  fondsUrgence?: number;
  dettesTotales?: number;
  epargneRetraite?: number;
  tauxEpargne?: number;
}

export interface CashflowData {
  logement: number;
  servicesPublics: number;
  assurances: number;
  telecom: number;
  alimentation: number;
  transport: number;
  sante: number;
  loisirs: number;
  /** Drapeaux d'inclusion dans le budget (synchronisation Budget > Dépenses) */
  includeFlags?: Record<string, boolean>;
  depensesSaisonnieres?: number;
  
  // Propriétés de ventilation des dépenses
  logementBreakdown?: Record<string, number>;
  servicesPublicsBreakdown?: Record<string, number>;
  assurancesBreakdown?: Record<string, number>;
  transportBreakdown?: Record<string, number>;
  santeBreakdown?: Record<string, number>;
  telecomBreakdown?: Record<string, number>;
  
  // Propriétés manquantes ajoutées
  epargne?: number;
  placements?: number;
  
  // NOUVEAU: Dates d'échéance pour les dépenses régulières
  dueDates?: ExpenseDueDates;
}

// NOUVEAU: Interface pour les dates d'échéance des dépenses
export interface ExpenseDueDates {
  logement?: ExpenseDueDate[];
  servicesPublics?: ExpenseDueDate[];
  assurances?: ExpenseDueDate[];
  telecom?: ExpenseDueDate[];
  alimentation?: ExpenseDueDate[];
  transport?: ExpenseDueDate[];
  sante?: ExpenseDueDate[];
  loisirs?: ExpenseDueDate[];
}

// NOUVEAU: Interface pour une date d'échéance spécifique
export interface ExpenseDueDate {
  id: string;
  name: string; // ex: "Hydro-Québec", "Téléphone cellulaire"
  amount: number;
  frequency: 'monthly' | 'bimonthly' | 'quarterly' | 'biannual' | 'annual' | 'irregular';
  dueDay?: number; // Jour du mois (1-31) pour les paiements mensuels
  dueDates?: string[]; // Dates spécifiques pour les paiements irréguliers (format: "MM-DD")
  nextDueDate?: string; // Prochaine date d'échéance calculée (format: "YYYY-MM-DD")
  isActive: boolean;
  notes?: string;
}

// NOUVEAU: Interface pour le plan budgétaire mensuel
export interface MonthlyBudgetPlan {
  month: string; // Format: "YYYY-MM"
  totalIncome: number;
  plannedExpenses: PlannedExpense[];
  totalPlannedExpenses: number;
  remainingBudget: number;
  savingsTarget: number;
  actualSavings: number;
}

// NOUVEAU: Interface pour une dépense planifiée
export interface PlannedExpense {
  id: string;
  name: string;
  category: string;
  amount: number;
  dueDate: string; // Format: "YYYY-MM-DD"
  isPaid: boolean;
  isRecurring: boolean;
  frequency?: string;
  notes?: string;
}

export interface AdvancedExpensesData {
  // Dépenses saisonnières
  winterExpenses?: Record<string, number>;
  summerExpenses?: Record<string, number>;
  
  // Versements avec dates
  winterExpensePayments?: {
    [expenseKey: string]: {
      [paymentKey: string]: {
        amount: number;
        date: string;
      };
    };
  };
  summerExpensePayments?: {
    [expenseKey: string]: {
      [paymentKey: string]: {
        amount: number;
        date: string;
      };
    };
  };
  
  // Factures complexes
  complexBills?: {
    taxesMunicipales?: number;
    taxesScolaires?: number;
    electriciteHiver?: number;
    electriciteEte?: number;
    electriciteIntersaisons?: number;
    assuranceHabitation?: number;
    assuranceAuto?: number;
    
    // Versements avec dates
    taxesPayments?: {
      [paymentKey: string]: {
        amount: number;
        date: string;
      };
    };
    electricitePayments?: {
      [paymentKey: string]: {
        amount: number;
        date: string;
      };
    };
  };
  
  // Vues temporelles
  monthlyView?: Record<string, number>;
  weeklyView?: Record<string, number>;
  plannedExpenses?: Record<string, number>;
  withdrawalPlanning?: Record<string, number>;
  budgetTracking?: Record<string, number>;
  expenseAnalysis?: Record<string, number>;
}

export interface Calculations {
  netWorth: number;
  retirementCapital: number;
  sufficiency: number;
  taxSavings: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  rrqOptimization?: RRQOptimizationResult;
  
  // NOUVEAUX: Calculs étendus
  oasGisProjection?: any;
  riskAnalysis?: any;
  recommendedActions?: any;
  employmentImpactAnalysis?: EmploymentImpactAnalysis; // NOUVEAU
  
  // Champs manquants pour compatibilité
  savingsRate?: number;
  projectedNetWorth?: number;
  liquidAssets?: number;
  retirementSavings?: number;
  realEstateEquity?: number;
}

export interface RRQOptimizationResult {
  totalMaintenant: number;
  total70: number;
  montantPerdu: number;
  ageRentabilite: number;
  valeurActualiseeMaintenant: number;
  valeurActualisee70: number;
  recommandation: string;
  difference: number;
  
  // NOUVEAUX: Champs étendus
  person1?: any;
  person2?: any;
  combinedStrategy?: any;
  householdImpact?: any;
}

// Import des types d'emploi précaire
import { EmploymentStatusData, EmploymentImpactAnalysis } from './employment-status';

// Import des types pour emplois saisonniers et revenus unifiés
export interface SeasonalJob {
  id: string;
  jobTitle: string;
  employer: string;
  startDate: string;
  endDate: string;
  estimatedEarnings: number;
  actualEarnings?: number;
  isCompleted: boolean;
  jobType: 'summer' | 'winter' | 'spring' | 'fall' | 'custom';
  notes?: string;
}

export interface PrivatePension {
  id: string;
  name: string;
  monthlyAmount: number;
  startDate: string;
  endDate?: string;
  frequency: 'monthly' | 'quarterly' | 'annually';
  paymentDay: number; // Jour du mois de versement (1, 10, 15, 30)
  description?: string;
  isActive: boolean;
}

export interface IncomeEntry {
  id: string;
  type: 'salaire' | 'rentes' | 'assurance-emploi' | 'dividendes' | 'revenus-location' | 'travail-autonome' | 'autres';
  description: string;
  
  // Montants selon la fréquence
  annualAmount?: number;
  monthlyAmount?: number;
  weeklyAmount?: number;
  
  // Spécifique au salaire
  salaryStartDate?: string; // Date de début d'emploi
  salaryEndDate?: string; // Date de fin d'emploi
  salaryFirstPaymentDate?: string; // Date du premier versement
  salaryFrequency?: 'weekly' | 'biweekly' | 'every15days' | 'semimonthly' | 'bimonthly' | 'monthly'; // Fréquence de paiement
  salaryNetAmount?: number; // Montant net par période
  
  // Révision salariale
  salaryRevisionDate?: string; // Date effective de la révision salariale
  salaryRevisionAmount?: number; // Nouveau montant après révision
  salaryRevisionFrequency?: 'weekly' | 'biweekly' | 'every15days' | 'semimonthly' | 'bimonthly' | 'monthly'; // Nouvelle fréquence (si différente)
  salaryRevisionDescription?: string; // Description de la révision (promotion, nouveau rôle, etc.)
  
  // Spécifique à l'assurance emploi
  weeklyGross?: number;
  weeklyNet?: number;
  eiStartDate?: string; // Date de début des prestations
  eiFirstPaymentDate?: string; // Date du premier versement
  eiPaymentFrequency?: 'weekly' | 'biweekly'; // Fréquence de versement
  eiEligibleWeeks?: number; // Nombre de semaines éligibles (15-45)
  weeksUsed?: number;
  maxWeeks?: number;
  
  // Révision assurance-emploi
  eiRevisionDate?: string; // Date effective de la révision
  eiRevisionAmount?: number; // Nouveau montant après révision
  eiRevisionDescription?: string; // Description de la révision
  
  // Spécifique aux rentes privées (pensions/viagères)
  pensionAmount?: number; // Montant de la rente
  pensionFrequency?: 'monthly' | 'quarterly' | 'semi-annual' | 'annual'; // Fréquence de versement
  pensionStartDate?: string; // Date de début de la rente
  pensionFirstPaymentDate?: string; // Date du premier versement
  pensionType?: 'viagere' | 'temporaire' | 'mixte'; // Type de rente
  survivorBenefit?: 'none' | '50%' | '75%' | '100%'; // Pourcentage versé au survivant
  isEstatePlanning?: boolean; // Inclure dans la planification successorale
  
  // Calculs "à ce jour"
  toDateAmount?: number;
  projectedAnnual?: number;
  
  // Métadonnées
  isActive: boolean;
  notes?: string;
}

export interface SVAdjustment {
  id: string;
  dateDebut: string;
  dateFin: string;
  montantMensuel: number;
  montantOriginal: number;
  raison: string;
  typeAjustement: 'reduction' | 'augmentation' | 'suspension' | 'retablissement';
  pourcentageAjustement: number;
}
