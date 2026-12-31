import type { UserData } from './index';
export const defaultUserData: UserData = {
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
    etatSante1: undefined,
    etatSante2: undefined,
    modeVieActif1: undefined,
    modeVieActif2: undefined,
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
