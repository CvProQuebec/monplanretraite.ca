import React from 'react';
import { Mail } from 'lucide-react';


const CONTACT_EMAIL = 'gerald.dore@gmail.com';

const Footer: React.FC<{ isEnglish: boolean }> = ({ isEnglish }) => {
  const isFr = !isEnglish;

  return (
    <footer
      style={{
        backgroundColor: '#0f172a',
        borderTop: '1px solid rgba(255,255,255,0.08)',
        padding: '32px 24px',
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      }}
    >
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
        }}
      >
        {/* Copyright */}
        <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.72)', margin: 0 }}>
          © {new Date().getFullYear()} MonPlanRetraite.ca —{' '}
          {isFr ? 'Tous droits réservés.' : 'All rights reserved.'}
        </p>

        {/* Contact */}
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          style={{
            display: 'inline-flex',
            maxWidth: '100%',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '8px',
            color: 'rgba(255,255,255,0.82)',
            textDecoration: 'none',
            fontSize: '16px',
            fontWeight: 500,
            padding: '8px 16px',
            borderRadius: '8px',
            border: '1px solid rgba(255,255,255,0.12)',
            minHeight: '40px',
            transition: 'color 0.2s ease, border-color 0.2s ease, background-color 0.2s ease',
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLElement).style.color = '#ffffff';
            (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.3)';
            (e.currentTarget as HTMLElement).style.backgroundColor = 'rgba(255,255,255,0.06)';
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.82)';
            (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.12)';
            (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
          }}
        >
          <Mail size={16} aria-hidden="true" />
          {isFr ? 'Questions ? ' : 'Questions? '}
          <span style={{ overflowWrap: 'anywhere', color: '#93c5fd', textDecoration: 'underline', textDecorationColor: 'rgba(147,197,253,0.4)' }}>
            {CONTACT_EMAIL}
          </span>
        </a>
      </div>
      <div style={{textAlign:'center', marginTop:16}}>
        <a style={{color:'#f6c66a', fontSize:18, textDecoration:'underline', padding:12}} href={isFr ? '/tarifs' : '/en/pricing'}>
          {isFr ? 'Tarifs' : 'Pricing'}
        </a>
      </div>
      <div className="flex flex-wrap justify-center gap-5 text-white underline mt-4">
      <a style={{color:'#f6c66a', textDecoration:'underline'}} href={isFr?'/confiance':'/en/trust'}>{isFr?'Confiance et confidentialité':'Trust and privacy'}</a>
      <a style={{color:'#f6c66a', textDecoration:'underline'}} href={isFr?'/mission':'/en/mission'}>{isFr?'Notre mission':'Our mission'}</a>
      <a style={{color:'#f6c66a', textDecoration:'underline'}} href={isFr?'/bibliotheque':'/en/library'}>{isFr?'Bibliothèque du lac':'Lakeside library'}</a></div>
    </footer>
  );
};

export default Footer;
