import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { TOOLS_CATALOG } from '@/config/tools-catalog';
import Meta from '@/components/ui/Meta';
import './PhaseJ.css';
import './FreeResources.css';

const resources = TOOLS_CATALOG.filter((x) => x.plan === 'free');
const money = (en: boolean, n: number) =>
  new Intl.NumberFormat(en ? 'en-CA' : 'fr-CA', {
    currency: 'CAD',
    style: 'currency',
  }).format(n);
const fields: Record<string, [string, string, number, number][]> = {
  'income-list': [
    ['RRQ ou RPC', 'QPP or CPP', 0, 1e7],
    ['Sécurité de la vieillesse', 'Old Age Security', 0, 1e7],
    ['Régime de l’employeur', 'Workplace pension', 0, 1e7],
    ['Retraits et autres revenus', 'Withdrawals and other income', 0, 1e7],
  ],
  reserve: [
    ['Réserve disponible', 'Available savings', 600, 1e8],
    ['Dépenses essentielles par mois', 'Monthly essentials', 1200, 1e7],
  ],
  goal: [
    ['Coût du projet', 'Target amount', 600, 1e8],
    ['Déjà épargné', 'Already saved', 100, 1e8],
    ['Mois disponibles', 'Months remaining', 10, 600],
  ],
  growth: [
    ['Épargne actuelle', 'Starting savings', 100, 1e8],
    ['Versement mensuel', 'Monthly deposit', 25, 1e6],
    ['Années', 'Years', 10, 60],
    ['Rendement annuel hypothétique (%)', 'Assumed annual return (%)', 3, 30],
  ],
  inflation: [
    ['Prix actuel', 'Price today', 100, 1e8],
    [
      'Inflation annuelle hypothétique (%)',
      'Assumed annual inflation (%)',
      2,
      30,
    ],
    ['Années', 'Years', 10, 60],
  ],
  fees: [
    ['Capital initial', 'Initial amount', 5000, 1e8],
    ['Rendement annuel brut (%)', 'Gross annual return (%)', 4, 30],
    ['Années', 'Years', 15, 60],
    ['Frais annuels A (%)', 'Annual fees A (%)', 2, 20],
    ['Frais annuels B (%)', 'Annual fees B (%)', 0.5, 20],
  ],
};
function Calculator({ id, en }: { id: string; en: boolean }) {
  const spec = fields[id];
  const t = (fr: string, eng: string) => (en ? eng : fr);
  const defaults = () => spec.map((f) => String(f[2]));
  const [values, set] = useState(defaults);
  const nums = values.map((v) => Number(v.replace(',', '.')));
  const valid = values.map(
    (v, i) =>
      /^\d+([.,]\d{1,2})?$/.test(v) &&
      nums[i] <= spec[i][3] &&
      (!['Years', 'Months remaining'].includes(spec[i][1]) ||
        (Number.isInteger(nums[i]) && nums[i] >= 1)) &&
      !(id === 'reserve' && i === 1 && nums[i] === 0),
  );
  const [a, b, c, d, e] = nums;
  const dollars = (n: number) => money(en, n);
  let label = '',
    result = '',
    note = '';
  if (id === 'income-list') {
    label = t('Total par mois', 'Monthly total');
    result = dollars(nums.reduce((x, y) => x + y, 0));
    note = t(
      'Utilisez les montants mensuels nets de vos relevés. Ne comptez chaque revenu qu’une fois.',
      'Use net monthly amounts from your statements. Count each income source only once.',
    );
  }
  if (id === 'reserve') {
    label = t('Dépenses couvertes', 'Time covered');
    result =
      (a / b).toLocaleString(en ? 'en-CA' : 'fr-CA', {
        maximumFractionDigits: 2,
      }) + t(' mois', ' months');
    note = t(
      'Réserve divisée par vos dépenses mensuelles essentielles.',
      'Savings divided by essential monthly expenses.',
    );
  }
  if (id === 'goal') {
    label = t('À mettre de côté par mois', 'Monthly amount to save');
    result = dollars(Math.ceil((Math.max(0, a - b) * 100) / c) / 100);
    note = t(
      'Sans intérêts, arrondi au cent supérieur.',
      'No interest, rounded up to the next cent.',
    );
  }
  if (id === 'growth') {
    let total = a;
    for (let m = 0; m < (valid[2] ? c * 12 : 0); m++)
      total = total * Math.pow(1 + d / 100, 1 / 12) + b;
    label = t('Valeur projetée', 'Projected value');
    result = dollars(total);
    note =
      t(
        'Versements en fin de mois. Capital et dépôts : ',
        'End-of-month deposits. Initial amount and deposits: ',
      ) + dollars(a + 12 * c * b);
  }
  if (id === 'inflation') {
    label = t('Coût projeté', 'Projected cost');
    result = dollars(a * Math.pow(1 + b / 100, c));
    note = t(
      'Le même taux est appliqué chaque année.',
      'The same rate applies every year.',
    );
  }
  if (id === 'fees') {
    const value = (rate: number) =>
      a * Math.pow((1 + b / 100) * (1 - rate / 100), c);
    label = t('Écart de valeur finale', 'Difference in final values');
    result = dollars(Math.abs(value(d) - value(e)));
    note =
      'A · ' +
      dollars(value(d)) +
      ' / B · ' +
      dollars(value(e)) +
      t(
        '. Frais prélevés en fin d’année après rendement.',
        '. Fees applied annually after returns.',
      );
  }
  return (
    <div className="j-budget">
      <div className="j-guide">
        {spec.map(([fr, eng, , max], i) => (
          <label key={i}>
            {t(fr, eng)}
            <input
              inputMode="decimal"
              value={values[i]}
              aria-invalid={!valid[i]}
              onChange={(ev) =>
                set(values.map((v, k) => (k === i ? ev.target.value : v)))
              }
            />
            {!valid[i] && (
              <span>
                {['Years', 'Months remaining'].includes(eng)
                  ? t('Nombre entier de 1 à ', 'Whole number from 1 to ')
                  : id === 'reserve' && i === 1
                    ? t('Montant positif jusqu’à ', 'Positive amount up to ')
                    : t('Nombre de 0 à ', 'Number from 0 to ')}
                {max}
              </span>
            )}
          </label>
        ))}
        <button onClick={() => set(defaults())}>
          {t('Rétablir l’exemple', 'Restore example')}
        </button>
      </div>
      <div>
        <div className="j-total" aria-live="polite">
          {valid.every(Boolean) ? (
            <>
              <h2>{label}</h2>
              <output>{result}</output>
              <p>{note}</p>
            </>
          ) : (
            t('Vérifiez les champs indiqués.', 'Check the highlighted fields.')
          )}
        </div>
        <p>
          {t(
            'Exemple éducatif en dollars canadiens. Modifiez les chiffres. Les projections supposent des taux constants, sans impôt ni rendement garanti.',
            'Educational example in Canadian dollars. Change the amounts. Projections assume constant rates, exclude taxes and do not guarantee returns.',
          )}
        </p>
      </div>
    </div>
  );
}
function Family({ en }: { en: boolean }) {
  const checks = en
    ? [
        'A trusted person knows where to find my emergency contacts.',
        'My medication list is current.',
        'My family knows where to find my important documents.',
        'My recurring bills are listed.',
        'Someone knows how to look after my home and pets.',
        'I have set a date to review this list.',
      ]
    : [
        'Une personne de confiance sait où trouver mes contacts d’urgence.',
        'Ma liste de médicaments est à jour.',
        'Mes proches savent où trouver mes documents importants.',
        'Mes paiements récurrents sont recensés.',
        'Une personne sait comment veiller sur mon domicile et mes animaux.',
        'J’ai prévu une date pour revoir cette liste.',
      ];
  const [done, set] = useState<boolean[]>(checks.map(() => false));
  return (
    <div className="j-guide">
      <h2 aria-live="polite">
        {done.filter(Boolean).length} / 6{' '}
        {en ? 'completed' : 'éléments vérifiés'}
      </h2>
      {checks.map((v, i) => (
        <label className="k-check" key={v}>
          <input
            type="checkbox"
            checked={done[i]}
            onChange={() => set(done.map((x, j) => (j === i ? !x : x)))}
          />
          {v}
        </label>
      ))}
      <div className="j-links">
        <Link to={en ? '/free/payments' : '/gratuit/prelevements'}>
          {en ? 'List my payments' : 'Lister mes prélèvements'}
        </Link>
        <Link to={en ? '/kit' : '/trousse'}>
          {en
            ? 'Optional paid family kit'
            : 'Trousse familiale payante, facultative'}
        </Link>
      </div>
    </div>
  );
}
function Payments({ en }: { en: boolean }) {
  const blank = () => ['', '', '', '12'];
  const [rows, set] = useState([blank(), blank(), blank()]);
  const labels = en
    ? ['Payee', 'Account nickname', 'Amount ($)', 'Frequency']
    : ['Fournisseur', 'Surnom du compte', 'Montant ($)', 'Fréquence'];
  const valid = rows.every((r) => /^\d{0,9}([.,]\d{1,2})?$/.test(r[2]));
  const total = rows.reduce(
    (sum, r) => sum + (Number(r[2].replace(',', '.')) * Number(r[3])) / 12,
    0,
  );
  return (
    <div className="j-guide">
      <p>
        {en
          ? 'Use nicknames only. Never enter card or account numbers.'
          : 'Utilisez des surnoms. N’inscrivez aucun numéro de compte ou de carte.'}
      </p>
      {rows.map((r, i) => (
        <fieldset key={i} className="k-row">
          <legend>
            {en ? 'Payment' : 'Paiement'} {i + 1}
          </legend>
          {labels.map((label, j) => {
            const change = (v: string) =>
              set(
                rows.map((old, k) =>
                  k !== i ? old : r.map((x, n) => (j === n ? v : x)),
                ),
              );
            return (
              <label key={j}>
                {label}
                {j === 3 ? (
                  <select
                    value={r[j]}
                    onChange={(ev) => change(ev.target.value)}
                  >
                    {[12, 52, 26, 4, 1].map((n, k) => (
                      <option value={n} key={n}>
                        {
                          (en
                            ? [
                                'Monthly',
                                'Weekly',
                                'Every two weeks',
                                'Quarterly',
                                'Annually',
                              ]
                            : [
                                'Mensuelle',
                                'Hebdomadaire',
                                'Aux deux semaines',
                                'Trimestrielle',
                                'Annuelle',
                              ])[k]
                        }
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    autoComplete="off"
                    inputMode={j === 2 ? 'decimal' : 'text'}
                    value={r[j]}
                    onChange={(ev) => change(ev.target.value)}
                  />
                )}
              </label>
            );
          })}
          <button onClick={() => set(rows.filter((_, k) => i !== k))}>
            {en ? 'Remove' : 'Retirer'}
          </button>
        </fieldset>
      ))}
      <div className="j-links">
        <button onClick={() => set([...rows, blank()])}>
          {en ? '+ Add payment' : '+ Ajouter un paiement'}
        </button>
        <strong aria-live="polite">
          {valid
            ? (en ? 'Monthly average · ' : 'Moyenne mensuelle · ') +
              money(en, total)
            : en
              ? 'Check amounts.'
              : 'Vérifiez les montants.'}
        </strong>
      </div>
    </div>
  );
}
export default function FreeResources({ en }: { en: boolean }) {
  const { slug } = useParams();
  const base = en ? '/free' : '/gratuit';
  const item = resources.find(
    (x) => (en ? x.routeEn : x.routeFr) === base + '/' + slug,
  );
  const title = item
    ? en
      ? item.titleEn
      : item.titleFr
    : en
      ? '12 free resources'
      : '12 ressources gratuites';
  const desc = item
    ? en
      ? item.descEn
      : item.descFr
    : en
      ? 'Start with your own numbers, at your own pace.'
      : 'Commencez à votre rythme, avec les montants qui vous ressemblent.';
  return (
    <div className="j k-free">
      <Meta
        title={title + ' | MonPlanRetraite.ca'}
        description={desc}
        lang={en ? 'en' : 'fr'}
      />
      <small>{en ? 'Québec · Free access' : 'Québec · Accès gratuit'}</small>
      <h1>{title}</h1>
      <p>{desc}</p>
      {item ? (
        <div key={item.id}>
          {item.id === 'family-check' ? (
            <Family en={en} />
          ) : item.id === 'payments' ? (
            <Payments en={en} />
          ) : (
            <Calculator id={item.id} en={en} />
          )}
          <p>
            {en
              ? 'This worksheet does not save entries. Print before leaving.'
              : 'Cette fiche ne sauvegarde pas vos réponses. Imprimez-la avant de quitter.'}
          </p>
          <div className="j-links">
            <button className="j-go" onClick={() => window.print()}>
              {en ? 'Print or save as PDF' : 'Imprimer ou enregistrer en PDF'}
            </button>
            <Link to={base}>
              {en ? 'All free resources' : 'Toutes les ressources gratuites'}
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="j-grid">
            {[
              'expense-planning',
              'goal',
              'payments',
              'reserve',
              'growth',
              'fees',
              'inflation',
              'income-list',
              'rrq-quick-compare',
              'rrq-delay-simulator',
              'family-check',
              'financial-assistant',
            ].map((id, index) => {
              const r = resources.find((x) => x.id === id)!;
              return (
                <article className="j-story" key={id}>
                  <div>
                    <small>{en ? 'Free' : 'Gratuit'}</small>
                    <h3>{en ? r.titleEn : r.titleFr}</h3>
                    <p>{en ? r.descEn : r.descFr}</p>
                    <Link className="j-read" to={en ? r.routeEn : r.routeFr}>
                      {
                        (en
                          ? [
                              'Open my budget',
                              'Plan my savings',
                              'List my payments',
                              'Check my reserve',
                              'Project my savings',
                              'Compare fees',
                              'Estimate future costs',
                              'Total my income',
                              'Compare QPP',
                              'Explore a delay',
                              'Check family readiness',
                              'Start the assistant',
                            ]
                          : [
                              'Ouvrir mon budget',
                              'Planifier mon épargne',
                              'Lister mes paiements',
                              'Évaluer ma réserve',
                              'Simuler mon épargne',
                              'Comparer les frais',
                              'Estimer mes achats',
                              'Calculer mes revenus',
                              'Comparer ma rente',
                              'Simuler un report',
                              'Préparer mes proches',
                              'Démarrer l’assistant',
                            ])[index]
                      }{' '}
                      →
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
          <Link to={en ? '/en/blog' : '/blog'}>
            {en
              ? 'Read Magazine Horizon for free'
              : 'Lire gratuitement Magazine Horizon'}{' '}
            →
          </Link>
        </>
      )}
    </div>
  );
}
