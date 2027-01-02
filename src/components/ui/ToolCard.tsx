import React from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import type { ToolItem } from '@/config/tools-catalog';
import { useSubscriptionLimits } from '@/hooks/useSubscriptionLimits';
import { permits } from '@/config/planAccess';

export function ToolCard({ tool, english }: { tool: ToolItem; english?: boolean }) {
  const language = useLanguage();
  const isEnglish = english ?? language.isEnglish;
  const { toolPlan } = useSubscriptionLimits();
  const locked = !permits(toolPlan, tool.plan);

  const title = isEnglish ? tool.titleEn : tool.titleFr;
  const desc = isEnglish ? tool.descEn : tool.descFr;
  const href = isEnglish ? tool.routeEn : tool.routeFr;

  const planClass =
    tool.plan === 'free' ? 'plan-free' : tool.plan !== 'expert' ? 'plan-pro' : 'plan-expert';

  const planLabel =
    tool.plan === 'free'
      ? isEnglish
        ? 'Free'
        : 'Gratuit'
      : tool.plan === 'professional'
        ? 'Plus'
        : tool.plan === 'essential' ? (isEnglish ? 'Essential' : 'Essentiel')
        : 'Expert';

  const cardLabel = `${title} - ${planLabel}`;
  const budget = tool.id === 'expense-planning';
  const buttonText = budget ? (isEnglish ? 'Calculate my budget' : 'Calculer mon budget')
    : (isEnglish ? 'Open this tool' : 'Ouvrir cet outil');
  const actionLabel = locked
    ? `${isEnglish ? 'View required plan for' : 'Voir le forfait requis pour'} ${title}`
    : `${buttonText} — ${title}`;

  return (
    <article
      className={`mpr-result-card ${planClass}`}
      role="region"
      aria-label={cardLabel}
      tabIndex={0}
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h3 className="h3 m-0 min-w-0 break-words text-left">{title}</h3>
        <span className="badge shrink-0">{planLabel}</span>
      </div>

      <p className="text-left text-[16px] leading-7 text-[color:var(--mpr-text)]">{desc}</p>

      <div className="mt-4">
        {locked ? (
          <a
            className="senior-btn senior-btn-primary"
            href={isEnglish ? '/en/pricing' : '/tarifs'}
            aria-label={actionLabel}
          >
            {isEnglish ? 'View plans' : 'Voir les forfaits'}
          </a>
        ) : (
          <div className="flex items-start gap-2">
            <a className="senior-btn senior-btn-secondary" href={href} aria-label={actionLabel}>
              {buttonText}
            </a>
          </div>
        )}
      </div>
    </article>
  );
}

export default ToolCard;
