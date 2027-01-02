import LecturePratique, { lectures } from './LecturePratique';
import Lesson, {routes} from './Lessons';
import React from 'react';
import { Link, useParams } from 'react-router-dom';
import MarkdownIt from 'markdown-it';
import anchor from 'markdown-it-anchor';
import toc from 'markdown-it-table-of-contents';
import {
  getAllPosts,
  getPrevNext,
  getCategoryDisplayLabel,
} from './utils/content';
import Meta from '@/components/ui/Meta';
import '../PhaseJ.css';

const md = new MarkdownIt({ html: false, linkify: true, typographer: true })
  .use(anchor, { level: [2, 3] })
  .use(toc, { includeLevel: [2, 3], markerPattern: /^\[toc\]/im });
export default function BlogPost({
  language: lang = 'fr',
}: {
  language?: 'fr' | 'en';
}) {
  const { slug } = useParams();
  const en = lang === 'en',
    home = en ? '/en/blog' : '/blog';
  const post = getAllPosts(lang).find((p) => p.slug === slug);
  if (!post)
    return (
      <div className="j">
        <h1>{en ? 'Article unavailable' : 'Article introuvable'}</h1>
        <Link to={home}>Magazine Horizon</Link>
      </div>
    );
  const { prev, next } = getPrevNext(post.slug, lang);
  const other = getAllPosts(en ? 'fr' : 'en').find((p) =>
    en
      ? p.slug === post.relatedSlugFr || p.relatedSlugEn === post.slug
      : p.slug === post.relatedSlugEn || p.relatedSlugFr === post.slug,
  );
  const budget = /budget|depenses|expenses|cost-of-living|cout-de-la-vie/.test(
    post.slug,
  );
  const family = /succession|documents|estate|fraud/.test(post.slug);
  const topic = /tax|impot|fiscal|income-sharing/.test(post.slug)
    ? '#impots'
    : /pension|rente|rrq|cpp|ferr|rrif/.test(post.slug)
      ? '#revenus'
      : '';
  const target = budget
    ? en
      ? '/expense-planning'
      : '/planification-depenses'
    : family
      ? en
        ? '/kit'
        : '/trousse'
      : (en ? '/tools' : '/outils') + topic;
  const label = budget
    ? en
      ? 'Try the live budget'
      : 'Essayer le budget en direct'
    : family
      ? en
        ? 'Explore the family kit'
        : 'Découvrir la trousse familiale'
      : en
        ? 'Explore calculators'
        : 'Explorer les calculateurs';
  const html = md.render(
    post.content.replace(/^\s*#\s+[^\n]+\n/, '').replace(/^# /gm, '## '),
  );
  return (
    <article className="j-mag">
      <Meta title={post.seoTitle} description={post.excerpt} lang={lang} />
      <header className="j-cover">
        <img
          src={family || budget ? '/hero-couple.png' : '/hero-woman.png'}
          alt=""
        />
        <div>
          <Link to={home}>← Magazine Horizon</Link>
          <small>{getCategoryDisplayLabel(post.category, lang)}</small>
          <h1>{post.title}</h1>
          <span className="j-meta">
            {post.readingTime} min ·{' '}
            {post.lastUpdated ? (en ? 'Updated ' : 'Mise à jour le ') : ''}
            {post.lastUpdated || post.date}
          </span>
          {other && (
            <Link to={(en ? '/blog/' : '/en/blog/') + other.slug}>
              {en ? 'Lire en français' : 'Read in English'} →
            </Link>
          )}
        </div>
      </header>
      {(en || !lectures[post.slug]) && routes.map((pair,i)=>pair[+en]===post.slug ? <Lesson key={i} en={en} i={i}/> : null)}
      <div className="j-body">
        {!!post.keyPoints?.length && (
          <aside className="j-guide">
            <h2>{en ? 'Key points' : 'À retenir'}</h2>
            <ul>
              {post.keyPoints.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </aside>
        )}
        <div className="j-prose" dangerouslySetInnerHTML={{ __html: html }} />
        {!en && lectures[post.slug] && <>
          <LecturePratique key={post.slug} item={lectures[post.slug]} />
          {routes.map((pair,i)=>pair[+en]===post.slug ? <Lesson key={i} en={en} i={i}/> : null)}
        </>}
        <aside className="j-guide">
          <h2>
            {en ? 'How about your situation?' : 'Et dans votre situation?'}
          </h2>
          <div className="j-links">
            <Link className="j-go" to={target}>
              {label} →
            </Link>
            <Link to={en ? '/my-dossier' : '/mon-dossier'}>
              {en ? 'Prepare my file' : 'Préparer mon dossier'}
            </Link>
          </div>
        </aside>
        <nav className="j-links">
          {prev && <Link to={home + '/' + prev.slug}>← {prev.title}</Link>}
          {next && <Link to={home + '/' + next.slug}>{next.title} →</Link>}
        </nav>
      </div>
    </article>
  );
}
