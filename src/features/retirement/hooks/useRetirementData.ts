import { parseRetirementFile } from '@/lib/retirementFile';
// src/features/retirement/hooks/useRetirementData.ts
import { useState, useEffect, useMemo } from 'react';
import { UserData, Calculations } from '../types';
import { CalculationService } from '../services/CalculationService';
import { InputSanitizer } from '@/utils/inputSanitizer';
import { RetirementDataRepository } from '../services/RetirementDataRepository';

// Utilisation de sessionStorage pour la persistance temporaire uniquement
const SESSION_STORAGE_KEY = 'retirement-session-data';
const LOCAL_STORAGE_KEY = 'retirement-backup-data';

const defaultUserData: UserData = {
  personal: {
    prenom1: '',  // Maintenant vide
    nom1: '',
    prenom2: '',  // Maintenant vide
    nom2: '',
    naissance1: '',  // Maintenant vide
    naissance2: '',  // Maintenant vide
    sexe1: '' as any,
    sexe2: '' as any,
    salaire1: 0,  // Maintenant vide
    salaire2: 0,  // Maintenant vide
    // Nouvelles valeurs par défaut
    statutProfessionnel1: '' as any,
    statutProfessionnel2: '' as any,
    ageRetraiteSouhaite1: 0,
    ageRetraiteSouhaite2: 0,
    depensesRetraite: 0,  // Maintenant vide
    // Revenus unifiés
    unifiedIncome1: [],
    unifiedIncome2: [],
    // Champs d'investissements
    soldeREER1: 0,
    dateREER1: '',
    soldeCELI1: 0,
    dateCELI1: '',
    soldeCRI1: 0,
    dateCRI1: '',
    soldeREER2: 0,
    dateREER2: '',
    soldeCELI2: 0,
    dateCELI2: '',
    soldeCRI2: 0,
    dateCRI2: '',
    
    // === CHAMPS ANALYSE DE LONGÉVITÉ AVANCÉE ===
    // Situation familiale
    statutMatrimonial: '',
    enfants: false,
    
    // Facteurs socio-économiques
    situationFamiliale: '',
    niveauCompetences1: undefined,
    niveauCompetences2: undefined,
    secteurActivite1: '',
    secteurActivite2: '',
    regionEconomique: '',
    tauxChomageRegional: 0,
    experienceFinanciere1: undefined as any,
    experienceFinanciere2: undefined as any,
    objectifPrincipal: undefined,
    tempsDisponible: undefined,
    toleranceRisqueInvestissement1: undefined as any,
    toleranceRisqueInvestissement2: undefined as any,
    
    // Facteurs de santé et mode de vie
    etatSante1: '',
    etatSante2: '',
    modeVieActif1: '',
    modeVieActif2: '',
    smokingStatus1: '',
    smokingStatus2: '',
    yearsQuitSmoking1: 0,
    yearsQuitSmoking2: 0,
    height1: 0,
    height2: 0,
    weight1: 0,
    weight2: 0,
    physicalActivity1: '',
    physicalActivity2: '',
    chronicConditions1: [] as string[],
    chronicConditions2: [] as string[],
    
    // Facteurs environnementaux
    livingEnvironment1: '',
    livingEnvironment2: '',
    housingType1: '',
    housingType2: '',
    familyComposition1: '',
    familyComposition2: '',
    distanceToSpecializedCare1: 0,
    distanceToSpecializedCare2: 0,
    waterQuality1: '',
    waterQuality2: '',
    airQuality1: '',
    airQuality2: '',
    noiseLevel1: '',
    noiseLevel2: '',
    accessToGreenSpaces1: '',
    accessToGreenSpaces2: '',
    transportAccess1: '',
    transportAccess2: '',
    communitySupport1: '',
    communitySupport2: '',
    crimeRate1: '',
    crimeRate2: '',
    climateStressors1: [] as string[],
    climateStressors2: [] as string[]
  },
  retirement: {
    rrqAgeActuel1: 0,  // Maintenant vide
    rrqMontantActuel1: 0,
    rrqMontant70_1: 0,
    esperanceVie1: 0,  // Maintenant vide
    rrqAgeActuel2: 0,  // Maintenant vide
    rrqMontantActuel2: 0,
    rrqMontant70_2: 0,
    esperanceVie2: 0,  // Maintenant vide
    rregopMembre1: '' as any,  // Maintenant vide
    rregopAnnees1: 0,
    pensionPrivee1: 0,
    pensionPrivee2: 0,
    // Valeurs par défaut pour la Sécurité de la vieillesse
    svMontant1: 0,
    svMontant2: 0,
    svRevenus1: 0,
    svRevenus2: 0,
    svAgeDebut1: 0,  // Maintenant vide
    svAgeDebut2: 0,  // Maintenant vide
    // Champs pour la gestion biannuelle SV
    svBiannual1: undefined,
    svBiannual2: undefined
  },
  savings: {
    reer1: 0,
    reer2: 0,
    celi1: 0,
    celi2: 0,
    placements1: 0,
    placements2: 0,
    epargne1: 0,
    epargne2: 0,
    cri1: 0,
    cri2: 0,
    residenceValeur: 0,
    residenceHypotheque: 0
  },
      cashflow: {
      logement: 0,
      servicesPublics: 0,
      assurances: 0,
      telecom: 0,
      alimentation: 0,
      transport: 0,
      sante: 0,
      loisirs: 0
    }
  };

// Validation des données
const validateUserData = (data: any): UserData => {
  try {
    // Fusionner avec les données par défaut pour s'assurer que toutes les sections existent
    const mergedData = {
      ...defaultUserData,
      ...data,
      personal: {
        ...defaultUserData.personal,
        ...data.personal,
        // S'assurer que les revenus unifiés sont des tableaux valides
        unifiedIncome1: Array.isArray(data.personal?.unifiedIncome1) ? data.personal.unifiedIncome1 : [],
        unifiedIncome2: Array.isArray(data.personal?.unifiedIncome2) ? data.personal.unifiedIncome2 : []
      },
      retirement: {
        ...defaultUserData.retirement,
        ...data.retirement
      },
      savings: {
        ...defaultUserData.savings,
        ...data.savings
      },
      cashflow: {
        ...defaultUserData.cashflow,
        ...data.cashflow
      }
    };

    // Validation des salaires (doivent être des nombres positifs)
    if (mergedData.personal.salaire1 < 0 || mergedData.personal.salaire2 < 0) {
      console.warn('Salaires négatifs détectés, correction automatique');
      mergedData.personal.salaire1 = Math.max(0, mergedData.personal.salaire1);
      mergedData.personal.salaire2 = Math.max(0, mergedData.personal.salaire2);
    }

    // Synchroniser dépenses de retraite (mensuelles) avec depensesMensuelles
    try {
      if ((mergedData.personal?.depensesMensuelles || 0) > 0) {
        mergedData.personal.depensesRetraite = mergedData.personal.depensesMensuelles;
      } else if ((mergedData.personal?.depensesRetraite || 0) > 0 && (!mergedData.personal?.depensesMensuelles || mergedData.personal.depensesMensuelles === 0)) {
        mergedData.personal.depensesMensuelles = mergedData.personal.depensesRetraite;
      }
    } catch {}

    // Harmoniser investissements entre personal.solde* et savings.*
    try {
      const mapPairs: Array<[keyof UserData['savings'], keyof UserData['personal']]> = [
        ['reer1', 'soldeREER1' as any],
        ['reer2', 'soldeREER2' as any],
        ['celi1', 'soldeCELI1' as any],
        ['celi2', 'soldeCELI2' as any],
        ['cri1',  'soldeCRI1'  as any],
        ['cri2',  'soldeCRI2'  as any],
      ];

      for (const [sKey, pKey] of mapPairs) {
        const sVal = Number((mergedData.savings as any)?.[sKey] ?? 0);
        const pVal = Number((mergedData.personal as any)?.[pKey] ?? 0);
        if ((sVal || 0) <= 0 && (pVal || 0) > 0) {
          (mergedData.savings as any)[sKey] = pVal;
        }
        if ((sVal || 0) > 0 && (pVal || 0) <= 0) {
          (mergedData.personal as any)[pKey] = sVal;
        }
      }
    } catch {}

    // Normalisation Personne 2 absente OU célibataire: remettre à zéro
    try {
      const marital = (mergedData.personal?.statutMatrimonial || '').toLowerCase();
      const isSingle = marital === 'celibataire' || marital === 'single';
      const p2HasAny = !!(mergedData.personal?.prenom2 || mergedData.personal?.nom2 || mergedData.personal?.naissance2 || mergedData.personal?.sexe2 || mergedData.personal?.salaire2);
      if (isSingle || !p2HasAny) {
        mergedData.personal.prenom2 = '';
        mergedData.personal.nom2 = '';
        mergedData.personal.naissance2 = '';
        mergedData.personal.sexe2 = '' as any;
        mergedData.personal.salaire2 = 0;
        mergedData.personal.unifiedIncome2 = [];
        mergedData.savings.reer2 = 0;
        mergedData.savings.celi2 = 0;
        mergedData.savings.placements2 = 0;
        mergedData.savings.epargne2 = 0;
        mergedData.savings.cri2 = 0;
      }
    } catch {}

    return mergedData as UserData;
  } catch (error) {
    console.error('Erreur de validation des données:');
    console.log('🔄 Utilisation des données par défaut');
    return defaultUserData;
  }
};

export const useRetirementData = () => {
  const [userData, setUserData] = useState<UserData>(defaultUserData);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);

  // Charger les données au montage - session de cet onglet uniquement
  useEffect(() => {
    const loadData = () => {
      try {
        setIsLoading(true);
        setError(null);
        
        setUserData(RetirementDataRepository.loadInitialData(defaultUserData));
      } catch (error) {
        console.error('Erreur lors du chargement des données:');
        setError('Impossible de charger les données de session');
        setUserData(defaultUserData);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  // Sauvegarder automatiquement dans sessionStorage (temporaire)
  useEffect(() => {
    if (!isLoading && userData !== defaultUserData) {
      try {
        // Sauvegarde centralisée
        RetirementDataRepository.save(userData);
        console.log('💾 Données sauvegardées (repository)');
      } catch (error) {
        console.error('Erreur lors de la sauvegarde:');
        setError('Impossible de sauvegarder les données');
      }
    }
  }, [userData, isLoading]);

  // Écouter les événements d'importation de données
  useEffect(() => {
    const handleDataImported = (event: CustomEvent) => {
      try {
        const importedData = event.detail.data;
        const validatedData = validateUserData(importedData);
        setUserData(validatedData);
        console.log('📥 Données importées reçues via événement et appliquées');
      } catch (error) {
        console.error('Erreur lors du traitement des données importées:');
      }
    };

    window.addEventListener('retirementDataImported', handleDataImported as EventListener);

    return () => {
      window.removeEventListener('retirementDataImported', handleDataImported as EventListener);
    };
  }, []);

  // Nettoyer automatiquement à la fermeture de la session
  useEffect(() => {
    const handleBeforeUnload = () => {
      // Sauvegarder une copie de sauvegarde locale avant de fermer
      try {
        if (userData !== defaultUserData) {
          // Politique: aucune persistance locale automatique
          RetirementDataRepository.saveBackupBeforeUnload(sessionId, userData);
        }
      } catch (error) {
        console.error('Erreur lors de la sauvegarde locale:');
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        handleBeforeUnload();
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      handleBeforeUnload(); // Sauvegarde finale
    };
  }, [userData, sessionId]);

  // Calculs mémorisés
  const calculations = useMemo(() => {
    try {
      return CalculationService.calculateAll(userData);
    } catch (error) {
      console.error('Erreur lors des calculs:');
      setError('Erreur dans les calculs financiers');
      return {
        netWorth: 0,
        retirementCapital: 0,
        sufficiency: 0,
        taxSavings: 0,
        monthlyIncome: 0,
        monthlyExpenses: 0
      };
    }
  }, [userData]);

  // Fonction de mise à jour partielle avec validation
  const updateUserData = (section: keyof UserData, updates: any) => {
    try {
      setError(null);
      
      // Sanitize input data before updating
      const sanitizedUpdates = InputSanitizer.sanitizeUserData(updates);
      
      setUserData(prev => ({
        ...prev,
        [section]: {
          ...prev[section],
          ...sanitizedUpdates
        }
      }));
    } catch (error) {
      console.error('Erreur lors de la mise à jour:');
      setError('Erreur lors de la mise à jour des données');
    }
  };

  // Fonction de réinitialisation complète
  const resetData = () => {
    try {
      setError(null);
      setUserData(defaultUserData);
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
      console.log('🔄 Données réinitialisées');
    } catch (error) {
      console.error('Erreur lors de la réinitialisation:');
      setError('Erreur lors de la réinitialisation');
    }
  };

  // Fonction de récupération de la dernière sauvegarde locale
  const restoreFromBackup = () => {
    try {
      const restored = RetirementDataRepository.restoreBackup(defaultUserData);
      if (restored) {
        setUserData(restored);
        setError(null);
        console.log('📥 Données restaurées depuis la sauvegarde locale (repository)');
        return true;
      }
      return false;
    } catch (error) {
      console.error('Erreur lors de la restauration:');
      setError('Impossible de restaurer les données de sauvegarde');
      return false;
    }
  };

  // Fonction de suppression de la sauvegarde locale
  const clearBackup = () => {
    try {
      RetirementDataRepository.clearBackup();
      console.log('🗑️ Sauvegarde locale supprimée');
    } catch (error) {
      console.error('Erreur lors de la suppression de la sauvegarde:');
    }
  };

  // Fonction d'export des données
  const exportData = () => {
    try {
      const dataStr = JSON.stringify(userData, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `retirement-data-${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      URL.revokeObjectURL(url);
      console.log('📤 Données exportées');
    } catch (error) {
      console.error('Erreur lors de l\'export:');
      setError('Impossible d\'exporter les données');
    }
  };

  // Fonction d'import des données
  const importData = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const payload = parseRetirementFile(content);
        const validatedData = validateUserData(payload);
        setUserData(validatedData);
        
        // Ne pas persister automatiquement en local: l'utilisateur conserve son fichier
        
        setError(null);
        console.log('📥 Données importées avec succès');
      } catch (error) {
        console.error('Erreur lors de l\'import:');
        setError('Format de fichier invalide');
      }
    };
    reader.readAsText(file);
  };

  // Vérifier s'il y a une sauvegarde locale disponible
  const hasBackup = () => {
    try {
      return localStorage.getItem(LOCAL_STORAGE_KEY) !== null;
    } catch {
      return false;
    }
  };

  // Calcul dynamique des progressions par section
  const calculateSectionProgress = (section: keyof UserData) => {
    try {
      const sectionData = userData[section];
      let totalFields = 0;
      let completedFields = 0;

      switch (section) {
        case 'personal':
          // Champs requis pour le profil personnel
          const personalFields = [
            'prenom1', 'naissance1', 'sexe1', 'salaire1', 'statutProfessionnel1', 
            'ageRetraiteSouhaite1', 'depensesRetraite'
          ];
          totalFields = personalFields.length;
          completedFields = personalFields.filter(field => {
            const value = sectionData[field];
            return value !== null && value !== undefined && value !== '' && value !== 0;
          }).length;
          break;

        case 'retirement':
          // Champs requis pour la planification retraite
          const retirementFields = [
            'rrqAgeActuel1', 'esperanceVie1', 'rregopMembre1', 'pensionPrivee1'
          ];
          totalFields = retirementFields.length;
          completedFields = retirementFields.filter(field => {
            const value = sectionData[field];
            return value !== null && value !== undefined && value !== '' && value !== 0;
          }).length;
          break;

        case 'savings':
          // Champs requis pour l'épargne
          const savingsFields = [
            'reer1', 'celi1', 'placements1', 'epargne1', 'residenceValeur'
          ];
          totalFields = savingsFields.length;
          completedFields = savingsFields.filter(field => {
            const value = sectionData[field];
            return value !== null && value !== undefined && value !== '' && value !== 0;
          }).length;
          break;

        case 'cashflow':
          // Champs requis pour le cashflow
          const cashflowFields = [
            'logement', 'servicesPublics', 'assurances', 'telecom', 'alimentation', 
            'transport', 'sante', 'loisirs'
          ];
          totalFields = cashflowFields.length;
          completedFields = cashflowFields.filter(field => {
            const value = sectionData[field];
            return value !== null && value !== undefined && value !== '' && value !== 0;
          }).length;
          break;



        default:
          return 0;
      }

      return totalFields > 0 ? Math.round((completedFields / totalFields) * 100) : 0;
    } catch (error) {
      console.error('Erreur lors du calcul de progression:');
      return 0;
    }
  };

  // Calcul du statut basé sur la progression
  const getSectionStatus = (progress: number): 'not-started' | 'in-progress' | 'completed' => {
    if (progress === 0) return 'not-started';
    if (progress < 100) return 'in-progress';
    return 'completed';
  };

  return {
    userData,
    updateUserData,
    calculations,
    isLoading,
    error,
    resetData,
    exportData,
    importData,
    restoreFromBackup,
    clearBackup,
    hasBackup,
    clearError: () => setError(null),
    sessionId,
    calculateSectionProgress,
    getSectionStatus
  };
};
