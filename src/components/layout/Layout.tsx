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
  const isEnglish = toolRoute(path)?.english ?? (
    ['/tools', '/my-dossier', '/my-budget', '/home', '/en'].includes(path) || path.startsWith('/en/') ||
    (!['/', '/fr', '/outils', '/mon-dossier', '/budget', '/mon-budget'].includes(path) &&
      !path.startsWith('/fr/') && language === 'en')
  );

  // Préchargement séquentiel des modules critiques pour seniors
  useEffect(() => {
    SeniorsOptimizationService.preloadCriticalModules();
  }, []);
  

  return (
    <div className="seniors-mode high-contrast min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 font-sans">
      <style>{`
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
      <AdaptiveHeader isEnglish={isEnglish} />
      
      <main>{children}</main>
      <Footer isEnglish={isEnglish} />
    </div>
  );
};

export default Layout;
