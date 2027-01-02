import { LakeNav, LakeHero, horizonPaths } from '../../pages/LakePages';
import { useRouteMetadata } from './RouteMetadata';
import { TOOLS_CATALOG } from '@/config/tools-catalog';
import { toolRoute } from '@/config/planAccess';
import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { AdaptiveHeader } from './header/AdaptiveHeader';
import { useLanguage } from '../../features/retirement/hooks/useLanguage';
import { SeniorsOptimizationService } from '../../services/SeniorsOptimizationService';
import Footer from './Footer';

// Import du CSS d'accessibilité pour seniors - appliqué globalement
import '../../styles/accessibility-seniors.css';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const { language } = useLanguage();
  
  const path = location.pathname.toLowerCase().replace(/\/+$/, '') || '/';
  useRouteMetadata(path);
  const isEnglish = path === "/free" || (path !== "/gratuit" && (toolRoute(path)?.english ?? (
    ['/kit', '/expenses', '/my-income', '/my-retirement', '/start-here', '/tools', '/my-dossier', '/my-budget', '/home', '/en'].includes(path) || path.startsWith('/en/') ||
    (!['/', '/accueil', '/fr', '/confiance','/mission','/bibliotheque','/tarifs', '/trousse', '/depenses', '/mes-revenus', '/ma-retraite', '/commencer', '/accueil', '/blog', '/fr', '/outils', '/mon-dossier', '/budget', '/mon-budget'].includes(path) &&
      !path.startsWith('/fr/') && language === 'en')
  )));

  // Préchargement séquentiel des modules critiques pour seniors
  useEffect(() => {
    SeniorsOptimizationService.preloadCriticalModules();
  }, []);
  

  const resource = TOOLS_CATALOG.find(t=>t.routeFr===path||t.routeEn===path);
  const v7 = path.startsWith('/gratuit/') ? 12 : path.startsWith('/free/') ? 13 : path.startsWith('/blog/') ? 8 : path.startsWith('/en/blog/') ? 9 : horizonPaths.indexOf(path);
  useEffect(() => {
    if (v7 < 8) return;
    document.documentElement.lang = v7 % 2 ? 'en' : 'fr';
    if (!location.hash) window.scrollTo(0, 0);
  }, [v7, path]);
  const lakeHome = ['/', '/en', '/fr', '/accueil', '/home'].includes(path);
  const compactForm = ['/expenses','/depenses','/mes-revenus','/my-income','/my-retirement','/ma-retraite'].includes(path);
  useEffect(() => {
    document.documentElement.lang = isEnglish ? 'en' : 'fr';
  }, [isEnglish, path]);
  return (
    <div className={lakeHome || v7 >= 0 ? "min-h-screen" : "seniors-mode high-contrast min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 font-sans"}>
      <style>{`
        @media screen {
          .mpr-form-page :is(div, section, form, fieldset, label, h1, input, select, button) {
            min-width: 0; max-width: 100%; overflow-wrap: anywhere;
          }
          .mpr-form-page button.whitespace-nowrap {
            white-space: normal; height: auto; min-height: 48px; padding-block: 10px;
          }
          .mpr-form-page :is(.flex.items-center, .flex.justify-between) { flex-wrap: wrap; }
        }
        @media (max-width: 1023px) {
          .mpr-form-page :is(.grid-cols-2,.grid-cols-3,.grid-cols-4) {grid-template-columns: minmax(0,1fr);}
        }
        .mpr-editorial :is(h1, h2, h3, p, a, button) { text-wrap: balance; }
        .mpr-editorial .mpr-phrase { display: block; max-width: 100%; }
        @media (max-width: 480px) {
          .mpr-kit > section > div:last-child { padding-inline: 0 !important; }
          .mpr-kit h1 { font-size: clamp(1.375rem, 7.45vw, 1.75rem) !important; }
          .mpr-kit a[href*="dpdcart.com"] { padding-inline: 12px !important; }
        }
        .mpr-editorial .mpr-price { white-space: nowrap; font-size: 1.15em; line-height: 1.2; }
        /* Global policy: permanently disable quick navigation popups site-wide */
        .seniors-fixed-nav,
        .floating-controls,
        .floating-nav {
          display: none !important;
        }
        /* Hide spacer that follows seniors-fixed-nav if present */
        .seniors-fixed-nav + div {
          display: none !important;
        }
      `}</style>
      {/* Header adaptatif - ancienne navigation + 4 blocs seniors uniquement sur accueil */}
      {!lakeHome && v7 < 0 && <AdaptiveHeader isEnglish={isEnglish} />}
      
      {v7 >= 0 && <LakeNav key={path} index={v7} otherPath={v7>=12 && resource ? (v7===12 ? resource.routeEn : resource.routeFr) : undefined} />}
      <main className={v7 >= 0 ? "horizon-pages" : compactForm ? "mpr-form-page" : undefined}>{v7 >= 0 && v7 < 8 && <LakeHero index={v7} />}{children}</main>
      <Footer isEnglish={isEnglish} />
    </div>
  );
};

export default Layout;
