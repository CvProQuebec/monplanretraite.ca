import React, { useEffect, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { TOOLS_CATALOG } from '@/config/tools-catalog';
import { useSubscriptionLimits } from '@/hooks/useSubscriptionLimits';
import { permits } from '@/config/planAccess';
import ToolCard from '@/components/ui/ToolCard';
import Meta from '@/components/ui/Meta';
import {
  Wallet,
  CalendarDays,
  PiggyBank,
  FolderOpen,
  Search,
} from 'lucide-react';
import './PhaseJ.css';

type ToolSection = {
  id: string;
  titleFr: string;
  titleEn: string;
  textFr: string;
  textEn: string;
  toolIds: string[];
};

const sections: ToolSection[] = [
  {
    id: 'evaluation',
    titleFr: 'Évaluer ma situation',
    titleEn: 'Assess my situation',
    textFr:
      'Commencez ici si vous voulez savoir où vous en êtes et quels points méritent votre attention.',
    textEn:
      'Start here if you want to understand where you stand and what deserves your attention.',
    toolIds: [
      'payments','reserve','goal','growth','inflation','fees','financial-assistant',
      'expense-planning',
      'advanced-performance-calculator',
      'four-percent-rule',
      'optimal-allocation',
      'excess-liquidity-detector',
      'inflation-protection',
    ],
  },
  {
    id: 'revenus',
    titleFr: 'Préparer mes revenus de retraite',
    titleEn: 'Prepare my retirement income',
    textFr:
      'Utilisez ces outils pour vos rentes, vos retraits et la durée de votre argent.',
    textEn:
      'Use these tools for pensions, withdrawals and how long your money may last.',
    toolIds: [
      'rrq-quick-compare',
      'income-list','rrq-delay-simulator',
      'cpp-timing',
      'ferr-optimization',
      'withdrawal-sequence',
      'dynamic-withdrawal',
      'rvdaa',
      'longevity-planning',
      'ccq',
    ],
  },
  {
    id: 'impots',
    titleFr: 'Réduire mes impôts',
    titleEn: 'Reduce my taxes',
    textFr:
      'Comparez différents retraits et différentes sources de revenu pour payer moins d’impôt.',
    textEn: 'Compare withdrawals and income sources to reduce your tax burden.',
    toolIds: [
      'multi-source-tax-optimization',
      'tax-impact-65',
      'rrsp-meltdown',
      'cash-wedge-bucket',
    ],
  },
  {
    id: 'situations',
    titleFr: 'Situations particulières',
    titleEn: 'Special situations',
    textFr:
      'Pour les besoins plus précis, comme le CELIAPP, la santé, la consolidation ou la succession.',
    textEn:
      'For more specific needs such as FHSA, health costs, consolidation or succession.',
    toolIds: [
      'celiapp',
      'healthcare-costs',
      'financial-consolidation',
      'asset-consolidation',
      'family-check',
      'succession-planning',
    ],
  },
];

const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
const icons = [Wallet, CalendarDays, PiggyBank, FolderOpen];
const reading = [
  [
    'creer-un-budget-realiste-pour-ses-premieres-annees-de-retraite',
    'creating-realistic-budget-first-years-retirement',
  ],
  [
    'comment-optimiser-vos-prestations-rrq-rpc-et-securite-de-la-vieillesse-le-guide-strategique-complet',
    'how-to-optimize-your-qpp-cpp-and-old-age-security-benefits-the-complete-strategic-guide',
  ],
  [
    'comment-partager-les-revenus-de-retraite-et-economiser-des-impots',
    'income-sharing-couples',
  ],
  [
    'les-documents-importants-a-garder-pour-sa-retraite',
    'important-retirement-documents',
  ],
];
const starts = [
  'expense-planning',
  'rrq-quick-compare',
  'multi-source-tax-optimization',
  'family-check',
];

export default function AllToolsPage() {
  const { pathname, hash } = useLocation();
  const en = pathname.replace(/\/+$/, '') === '/tools';
  const t = (fr: string, english: string) => (en ? english : fr);
  const [goal, setGoal] = React.useState('');
  const [free, setFree] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const [chosen, choose] = React.useState(-1);
  const questions = en
    ? [
        'What’s left each month?',
        'When should I start my pension?',
        'How do taxes affect my withdrawals?',
        'How can I prepare my family?',
      ]
    : [
        'Combien me reste-t-il par mois?',
        'Quand demander ma rente?',
        'Quel est l’effet de l’impôt sur mes retraits?',
        'Comment préparer mes proches?',
      ];
  const reset = () => {
    setFree(false);
    setQuery('');
    setGoal('');
    choose(-1);
  };
  useEffect(() => {
    reset();
    if (!hash) return;
    const timer = setTimeout(
      () => document.getElementById(hash.slice(1))?.scrollIntoView(),
      80,
    );
    return () => clearTimeout(timer);
  }, [hash, pathname]);
  const lists = useMemo(
    () =>
      sections.map((s) =>
        s.toolIds.flatMap((id) =>
          TOOLS_CATALOG.filter(
            (tool) =>
              tool.id === id &&
              (!goal || s.id === goal) &&
              (!free || tool.plan === 'free') &&
              normalize(
                en
                  ? tool.titleEn + ' ' + tool.descEn
                  : tool.titleFr + ' ' + tool.descFr,
              ).includes(normalize(query.trim())),
          ),
        ),
      ),
    [goal, free, query, en],
  );
  const count = lists.flat().length;
  const {toolPlan} = useSubscriptionLimits();
  const suggested = TOOLS_CATALOG.find((tool) => tool.id === starts[chosen]);
  const locked = suggested && !permits(toolPlan, suggested.plan);
  const actions = en
    ? ['Open my budget', 'Compare QPP pensions', 'Explore tax scenarios', 'Check family readiness']
    : ['Ouvrir mon budget', 'Comparer les rentes du RRQ', 'Explorer les scénarios fiscaux', 'Faire le point en famille'];
  const name = t(
    'Calculateurs et outils de retraite',
    'Retirement calculators and tools',
  );
  return (
    <div className="j j-tools">
      <Meta
        title={name + ' | MonPlanRetraite.ca'}
        description={questions.join(' ')}
        lang={en ? 'en' : 'fr'}
      />
      <div className="j-links"><Link className="j-go" to={en?'/free':'/gratuit'}>{t('Découvrir les 12 ressources gratuites','Explore 12 free resources')} →</Link></div><section className="j-guide" id="catalog">
        <small>{t('Parcours guidé', 'Guided path')}</small>
        <h2>
          {t('Que voulez-vous clarifier?', 'What would you like to clarify?')}
        </h2>
        <div className="j-questions">
          {questions.map((q, i) => {
            const Icon = icons[i];
            return (
              <button
                key={i}
                aria-pressed={chosen === i}
                onClick={() => {
                  reset();
                  if (i !== chosen) {
                    choose(i);
                    setGoal(sections[i].id);
                  }
                }}
              >
                <Icon aria-hidden />
                {q}
              </button>
            );
          })}
        </div>
        <div aria-live="polite">
          {suggested && (
            <div className="j-pick">
              <div>
                <small>
                  {t('Votre point de départ', 'Your starting point')}
                </small>
                <h3>{en ? suggested.titleEn : suggested.titleFr}</h3>
              </div>
              <a className="j-go" href={locked ? t('/tarifs', '/en/pricing') : en ? suggested.routeEn : suggested.routeFr}>
                {locked ? t('Voir les forfaits', 'View plans') : actions[chosen]} →
              </a>
            </div>
          )}
        </div>
      </section>
      <div className="j-links">
        {[
          [t('/commencer', '/start-here'), t('Par où commencer', 'Start here')],
          [
            t('/mon-dossier', '/my-dossier'),
            t('Préparer mon dossier', 'Prepare my file'),
          ],
          [
            t('/fr/rapports-retraite', '/en/retirement-reports'),
            t('Mes rapports', 'My reports'),
          ],
          [t('/blog', '/en/blog'), t('Lire le magazine', 'Read the magazine')],
        ].map(([url, title]) => (
          <Link key={url} to={url}>
            {title} →
          </Link>
        ))}
      </div>
      <div className="j-controls">
        <label>
          <Search aria-hidden />
          <input
            type="search"
            value={query}
            aria-label={t('Rechercher un outil', 'Search tools')}
            placeholder={t('Rechercher un outil', 'Search tools')}
            onChange={(e) => {
              setQuery(e.target.value);
              choose(-1);
            }}
          />
        </label>
        <select
          value={goal}
          aria-label={t('Sujet', 'Topic')}
          onChange={(e) => {
            setGoal(e.target.value);
            choose(-1);
          }}
        >
          <option value="">{t('Tous les sujets', 'All topics')}</option>
          {sections.map((s) => (
            <option key={s.id} value={s.id}>
              {en ? s.titleEn : s.titleFr}
            </option>
          ))}
        </select>
        <label>
          <input
            type="checkbox"
            checked={free}
            onChange={(e) => {
              setFree(e.target.checked);
              choose(-1);
            }}
          />
          {t('Outils gratuits seulement', 'Free tools only')}
        </label>
      </div>
      <div className="j-links">
        <span role="status">
          {count} / {TOOLS_CATALOG.length} {t('outils', 'tools')}
        </span>
        {(goal || free || query) && (
          <button onClick={reset}>{t('Tout afficher', 'Show all')}</button>
        )}
      </div>
      {sections.map(
        (s, i) =>
          lists[i].length > 0 && (
            <section id={s.id} key={s.id}>
              <h2>{en ? s.titleEn : s.titleFr}</h2>
              <p>{en ? s.textEn : s.textFr}</p>
              <div className="j-grid">
                {lists[i].map((tool) => (
                  <div id={'tool-' + tool.id} key={tool.id}>
                    <ToolCard tool={tool} english={en} />
                  </div>
                ))}
              </div>
              <Link
                className="j-related"
                to={(en ? '/en/blog/' : '/blog/') + reading[i][en ? 1 : 0]}
              >
                {en ? 'Read more' : 'À lire'} ·{' '}
                {
                  (en
                    ? [
                        'My first retirement budget',
                        'Pension benefits',
                        'Sharing income',
                        'Important documents',
                      ]
                    : [
                        'Mon premier budget de retraite',
                        'Les rentes publiques',
                        'Le partage des revenus',
                        'Les documents importants',
                      ])[i]
                }{' '}
                →
              </Link>
            </section>
          ),
      )}
      <p>
        {t(
          'Ces outils sont proposés à des fins éducatives.',
          'These tools are for educational purposes.',
        )}
      </p>
    </div>
  );
}
