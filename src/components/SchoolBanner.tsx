export default function SchoolBanner({ en }: { en: boolean }) {
  const url = '/ecole/?lang=' + (en ? 'en' : 'fr');
  return (
    <section aria-label={en ? 'Retirement School' : 'L’école de la retraite'}
      style={{ margin: '24px auto', maxWidth: 1160, padding: '24px 5%', borderRadius: 20, background: '#e4f2ee', color: '#112f54', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 20 }}>
      <div style={{ flex: '1 1 340px' }}>
        <h2 style={{ fontSize: 'clamp(26px, 3vw, 36px)', margin: 0, lineHeight: 1.2, color: 'inherit' }}>
          {en ? 'Retirement School' : 'L’école de la retraite'}
        </h2>
        <p style={{ fontSize: 18, margin: '8px 0 0', lineHeight: 1.5, color: 'inherit' }}>
          {en ? 'Is tax already taken off your pension? Try a simple example in one of 8 free interactive lessons.' : 'L’impôt est-il déjà déduit de votre rente? Faites le calcul dans l’une des 8 leçons interactives gratuites.'}
        </p>
      </div>
      <div style={{ display: 'grid', gap: 8, textAlign: 'center', fontSize: 18, fontWeight: 600 }}>
        <a href={url} style={{ padding: '12px 18px', background: '#112f54', color: 'white', borderRadius: 28 }}>
          {en ? 'Explore the lessons' : 'Découvrir les leçons'} →
        </a>
        <a href={url + '#sheets'} style={{ textDecoration: 'underline', padding: 10, color: 'inherit' }}>
          {en ? 'Printable worksheets' : 'Fiches à imprimer'}
        </a>
      </div>
    </section>
  );
}
