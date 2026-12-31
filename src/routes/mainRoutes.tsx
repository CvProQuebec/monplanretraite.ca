import React from "react";
import { Route } from "react-router-dom";

/**
 * MainRoutesHome
 * Extrait les routes d'accueil FR/EN pour alleger App.tsx.
 * Etape 1: petite extraction non risquee. D'autres groupes pourront suivre (profil, budget, etc.).
 */
const Accueil = React.lazy(() => import("@/pages/Accueil"));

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
      <Route path="/tarifs" element={<Prices english={false} />} />
      <Route path="/en/pricing" element={<Prices english />} />
    </>
  );
}

export default MainRoutesHome;
