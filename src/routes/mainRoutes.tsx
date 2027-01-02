import React from "react";
import { Route } from "react-router-dom";

/**
 * MainRoutesHome
 * Extrait les routes d'accueil FR/EN pour alleger App.tsx.
 * Etape 1: petite extraction non risquee. D'autres groupes pourront suivre (profil, budget, etc.).
 */
const Accueil = React.lazy(() => import("@/pages/Accueil"));

const FreeResources = React.lazy(()=>import('@/pages/FreeResources'));
const Library = React.lazy(()=>import('@/pages/blog/Library'));
const LakeInfo = React.lazy(()=>import('@/pages/LakeInfo'));
const Prices = React.lazy(() => import('@/pages/Prices'));

export function MainRoutesHome() {
  return (
    <>
      {/* Page d'accueil - "VOTRE RETRAITE, VOTRE HISTOIRE" */}
      <Route path="/" element={<Accueil />} />
      <Route path="/accueil" element={<Accueil />} />
      <Route path="/fr" element={<Accueil />} />
      <Route path="/home" element={<Accueil />} />
      <Route path="/en" element={<Accueil />} />
      <Route path="/gratuit/:slug?" element={<FreeResources en={false}/>} />
      <Route path="/free/:slug?" element={<FreeResources en/>} />
      <Route path="/confiance" element={<LakeInfo trust en={false} />} />
      <Route path="/en/trust" element={<LakeInfo trust en />} />
      <Route path="/mission" element={<LakeInfo en={false} />} />
      <Route path="/en/mission" element={<LakeInfo en />} />
      <Route path="/bibliotheque/ateliers" element={<Library />} />
      <Route path="/en/library/workshops" element={<Library initialEnglish />} />
      <Route path="/bibliotheque" element={<LakeInfo library en={false} />} />
      <Route path="/en/library" element={<LakeInfo library en />} />
      <Route path="/tarifs" element={<Prices english={false} />} />
      <Route path="/en/pricing" element={<Prices english />} />
    </>
  );
}

export default MainRoutesHome;
