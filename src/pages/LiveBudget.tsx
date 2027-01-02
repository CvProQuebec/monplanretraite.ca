import React from 'react';
import { Link } from 'react-router-dom';
import Meta from '@/components/ui/Meta';
import './PhaseJ.css';

const sample = ['4200', '1450', '650', '450', '900'];
export default function LiveBudget({ en }: { en: boolean }) {
  const [values, update] = React.useState(sample);
  const labels = en
    ? ['Net income', 'Housing', 'Food', 'Transportation', 'Other expenses']
    : [
        'Revenus nets',
        'Logement',
        'Alimentation',
        'Transport',
        'Autres dépenses',
      ];
  const title = en ? 'My live budget' : 'Mon budget en direct';
  const fmt = new Intl.NumberFormat(en ? 'en-CA' : 'fr-CA', {
    style: 'currency',
    currency: 'CAD',
  });
  const cents = values.map((v) =>
    Math.round(Number(v.replace(',', '.')) * 100),
  );
  const valid = values.map(
    (v) => /^\d{0,9}([.,]\d{0,2})?$/.test(v) && v !== '.' && v !== ',',
  );
  const expenses = cents.slice(1).reduce((a, b) => a + b, 0),
    income = cents[0],
    balance = income - expenses;
  const article = en
    ? '/en/blog/creating-realistic-budget-first-years-retirement'
    : '/blog/creer-un-budget-realiste-pour-ses-premieres-annees-de-retraite';
  return (
    <div className="j">
      <Meta
        title={title + ' | MonPlanRetraite.ca'}
        description={title}
        lang={en ? 'en' : 'fr'}
      />
      <small>{en ? 'Live budget · CAD' : 'Budget en direct · $ CA'}</small>
      <h1>{title}</h1>
      <p>
        {en
          ? 'Replace the example amounts with your monthly figures. Empty fields count as zero. Entries are not saved.'
          : 'Remplacez les montants fictifs par vos chiffres mensuels. Une case vide vaut zéro. Les montants ne sont pas sauvegardés.'}
      </p>
      <div className="j-mobile" aria-hidden="true">
        {en ? 'Monthly balance' : 'Solde mensuel'}{' '}
        <strong>
          {valid.every(Boolean) ? fmt.format(balance / 100) : '—'}
        </strong>
      </div>
      <div className="j-budget">
        <div className="j-guide">
          {values.map((v, i) => (
            <label key={i}>
              {labels[i]} ($)
              <input
                inputMode="decimal"
                value={v}
                aria-invalid={!valid[i]}
                onChange={(e) =>
                  update(values.map((x, k) => (i === k ? e.target.value : x)))
                }
              />
              {!valid[i] && (
                <span>
                  {en
                    ? 'Enter a positive amount or zero, with up to two decimals.'
                    : 'Entrez un montant positif ou zéro, avec au plus deux décimales.'}
                </span>
              )}
            </label>
          ))}
          <div className="j-links">
            <button onClick={() => update(sample)}>
              {en ? 'Restore example' : 'Rétablir l’exemple'}
            </button>
            <button onClick={() => update(sample.map(() => ''))}>
              {en ? 'Clear' : 'Effacer'}
            </button>
          </div>
        </div>
        <div>
          <div className="j-total" aria-live="polite">
            <h2>{en ? 'Monthly balance' : 'Solde mensuel'}</h2>
            {valid.every(Boolean) ? (
              <>
                <output>{fmt.format(balance / 100)}</output>
                <p>
                  {en ? 'Expenses' : 'Dépenses'} · {fmt.format(expenses / 100)}
                </p>
                {income > 0 && (
                  <>
                    <progress
                      aria-label={
                        en
                          ? 'Share of income spent'
                          : 'Part des revenus utilisée'
                      }
                      max={income}
                      value={Math.min(income, expenses)}
                    />
                    <p>
                      {Math.round((expenses * 100) / income)}{' '}
                      {en ? '% of income used' : '% des revenus utilisés'}
                    </p>
                  </>
                )}
                {balance < 0 && (
                  <p>
                    {en
                      ? 'Expenses exceed income.'
                      : 'Les dépenses dépassent les revenus.'}
                  </p>
                )}
              </>
            ) : (
              <p>
                {en ? 'Check your entries.' : 'Vérifiez les montants saisis.'}
              </p>
            )}
          </div>
          <aside className="j-guide">
            <h2>{en ? 'Further reading' : 'Pour aller plus loin'}</h2>
            <Link to={article}>
              {en
                ? 'Creating a realistic retirement budget'
                : 'Créer un budget de retraite réaliste'}{' '}
              →
            </Link>
          </aside>
        </div>
      </div>
      <div className="j-links">
        {!en && (
          <Link to="/planification-depenses/scenarios">
            Comparer des scénarios de dépenses →
          </Link>
        )}
        <Link to={en ? '/tools' : '/outils'}>
          {en ? 'All calculators' : 'Tous les calculateurs'}
        </Link>
      </div>
    </div>
  );
}
