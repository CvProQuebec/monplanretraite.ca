import SchoolBanner from '@/components/SchoolBanner';
import React from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import Meta from '@/components/ui/Meta';
import {
  getAllPosts,
  getCategoryDisplayLabel,
  type BlogPost,
} from './utils/content';
import '../PhaseJ.css';

const normalize = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
export default function BlogHome({
  language: lang = 'fr',
}: {
  language?: 'fr' | 'en';
}) {
  const en = lang === 'en';
  const all = getAllPosts(lang);
  const [q, search] = React.useState('');
  const [category, select] = React.useState('');
  const [limit, more] = React.useState(9);
  const [order, sort] = React.useState('new');
  const home = en ? '/en/blog/' : '/blog/';
  const featured =
    all.find((p) =>
      p.slug.startsWith(en ? 'creating-realistic-budget' : 'creer-un-budget'),
    ) || all[0];
  const categories = Array.from(new Set(all.map((p) => p.category))).sort(
    (a, b) => a.localeCompare(b, lang),
  );
  const posts = all
    .filter(
      (p) =>
        (category || q || p !== featured) &&
        (!category || category === p.category) &&
        normalize([p.title, p.excerpt, ...(p.tags || [])].join(' ')).includes(
          normalize(q.trim()),
        ),
    )
    .sort((a, b) =>
      order === 'new'
        ? b.date.localeCompare(a.date)
        : order === 'short'
          ? a.readingTime - b.readingTime
          : a.title.localeCompare(b.title, lang),
    );
  const meta = (p: BlogPost) => (
    <span className="j-meta">
      {getCategoryDisplayLabel(p.category, lang)} · {p.readingTime} min ·{' '}
      {p.lastUpdated || p.date}
    </span>
  );
  return (
    <div className="j-mag">
      <Meta
        title="Magazine Horizon | MonPlanRetraite.ca"
        lang={lang}
        description={
          en
            ? 'Retirement planning, pensions and family finances.'
            : 'Préparer sa retraite, comprendre les rentes et organiser ses finances.'
        }
      />
      {featured && (
        <section className="j-cover">
          <img src="/hero-couple.png" alt="" />
          <div>
            <small>Magazine Horizon · {en ? 'Featured' : 'À la une'}</small>
            <h1>{featured.title}</h1>
            {meta(featured)}
            <Link className="j-go" to={home + featured.slug}>
              {en ? 'Read the story' : 'Lire le reportage'} →
            </Link>
          </div>
        </section>
      )}
      <div className="j">
        <SchoolBanner en={en} />
        <div className="j-links">
          <Link to={en ? "/en/library/workshops" : "/bibliotheque/ateliers"}>{en ? "Explore 50 interactive lessons" : "Explorer les 50 leçons interactives"}</Link>
          <h2>{en ? 'Your reading list' : 'Vos lectures'}</h2>
          <Link to={en ? '/tools' : '/outils'}>
            {en ? 'Explore calculators' : 'Explorer les calculateurs'} →
          </Link>
        </div>
        <div className="j-controls">
          <label>
            <Search aria-hidden />
            <input
              type="search"
              placeholder={en ? 'Search articles' : 'Rechercher un article'}
              aria-label={en ? 'Search articles' : 'Rechercher un article'}
              value={q}
              onChange={(e) => {
                search(e.target.value);
                more(9);
              }}
            />
          </label>
          <select
            aria-label={en ? 'Topic' : 'Rubrique'}
            value={category}
            onChange={(e) => {
              select(e.target.value);
              more(9);
            }}
          >
            <option value="">
              {en ? 'All topics' : 'Toutes les rubriques'}
            </option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {getCategoryDisplayLabel(c, lang)}
              </option>
            ))}
          </select>
          <select
            aria-label={en ? 'Sort' : 'Trier'}
            value={order}
            onChange={(e) => sort(e.target.value)}
          >
            <option value="new">{en ? 'Newest first' : 'Plus récents'}</option>
            <option value="short">
              {en ? 'Quick reads' : 'Lectures courtes'}
            </option>
            <option value="az">A – Z</option>
          </select>
        </div>
        <div className="j-links">
          <span role="status">
            {posts.length} {en ? 'stories' : 'articles'}
            {!category &&
              !q &&
              (en ? ' beyond the feature' : ' en plus de la une')}
          </span>
          {(q || category) && (
            <button
              onClick={() => {
                select('');
                search('');
                more(9);
              }}
            >
              {en ? 'Show all' : 'Tout afficher'}
            </button>
          )}
        </div>
        <div className="j-grid">
          {posts.slice(0, limit).map((p, i) => (
            <article key={p.slug} className="j-story">
              <img
                loading="lazy"
                src={
                  [
                    '/horizon-0.svg',
                    '/hero-woman.png',
                    '/horizon-2.svg',
                    '/horizon-1.svg',
                    '/horizon-3.svg',
                    '/hero-couple.png',
                  ][i % 6]
                }
                alt=""
              />
              <div>
                {meta(p)}
                <h3>
                  <Link to={home + p.slug}>{p.title}</Link>
                </h3>
                <p>{p.excerpt}</p>
                <Link
                  className="j-read"
                  to={home + p.slug}
                  aria-label={(en ? 'Read ' : 'Lire ') + p.title}
                >
                  {en ? 'Read article' : 'Lire l’article'} →
                </Link>
              </div>
            </article>
          ))}
        </div>
        {limit < posts.length && (
          <button className="j-go" onClick={() => more(limit + 9)}>
            {en ? 'More stories' : 'Plus d’articles'} ↓
          </button>
        )}
      </div>
    </div>
  );
}
