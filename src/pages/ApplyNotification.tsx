import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { NotificationSchedulerService, type NotificationType } from '@/services/NotificationSchedulerService';
import { useRetirementData } from '@/features/retirement/hooks/useRetirementData';

const parseLeads = (raw: string | null | undefined): number[] | undefined => {
  if (!raw) return undefined;
  const nums = raw.split(',').map(s => parseInt(s.trim(), 10)).filter(n => !isNaN(n) && n > 0);
  return nums.length ? nums : undefined;
};

const parseChannels = (raw: string | null | undefined): Array<'inapp'|'email'|'sms'> | undefined => {
  if (!raw) return undefined;
  const allowed = new Set(['inapp','email','sms']);
  const arr = raw.split(',').map(s => s.trim()).filter(s => allowed.has(s)) as Array<'inapp'|'email'|'sms'>;
  return arr.length ? arr : undefined;
};

/**
 * ApplyNotification
 * Deep-link pour planifier une série de notifications 90/60/30.
 * Exemples:
 *  - /notifications/apply?type=FERR&scenarioId=default&leads=90,60,30&channels=inapp
 *  - /notifications/apply?type=RRQ&date=2026-02-01&scenarioId=default
 *  - /notifications/apply?type=WITHDRAWAL_NOTICE&date=2025-12-15&leads=30,14,7&channels=inapp,email
 *  - /notifications/apply?type=SV&date=2025-05-01&redirect=/notifications
 */
const ApplyNotification: React.FC = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { userData } = useRetirementData();
  const [status, setStatus] = useState<'idle'|'applying'|'done'|'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const run = async () => {
      setStatus('applying');
      setError(null);
      const type = params.get('type');
      const date = params.get('date'); // ISO YYYY-MM-DD
      const leads = parseLeads(params.get('leads'));
      const channels = parseChannels(params.get('channels'));
      const scenarioId = params.get('scenarioId') || 'default';
      const redirect = params.get('redirect') || '/notifications';

      try {
        if (!type) throw new Error('Paramètre "type" manquant (RRQ|SV|FERR|WITHDRAWAL_NOTICE)');

        const aliases: Record<string, NotificationType> = {
          RRQ:'RRQ_APPLICATION', SV:'OAS_APPLICATION', FERR:'FERR_CONVERSION',
          WITHDRAWAL_NOTICE:'WITHDRAWAL_NOTICE', RRQ_APPLICATION:'RRQ_APPLICATION',
          OAS_APPLICATION:'OAS_APPLICATION', FERR_CONVERSION:'FERR_CONVERSION'
        };
        if (!Object.prototype.hasOwnProperty.call(aliases,type)) throw new Error('Type de rappel inconnu');
        let target = date;
        if (!target && aliases[type] === 'FERR_CONVERSION') {
          const birth = userData.personal.naissance1;
          if (!birth || !/^\d{4}-\d{2}-\d{2}$/.test(birth)) throw new Error('Date de naissance requise');
          const year = Number(birth.slice(0,4))+71;
          target = year + (birth.endsWith('-02-29') ? '-02-28' : birth.slice(4));
        }
        if (!target || !/^\d{4}-\d{2}-\d{2}$/.test(target) ||
          !Number.isFinite(Date.parse(target)) || new Date(target).toISOString().slice(0,10)!==target)
          throw new Error('Date requise au format AAAA-MM-JJ');
        NotificationSchedulerService.scheduleSeries({type:aliases[type],scenarioId,targetDateISO:target,leads,meta:{channels}});

        setStatus('done');
        setTimeout(() => navigate(redirect), 250);
      } catch (e: any) {
        console.error('ApplyNotification error:', e);
        setError(e?.message || 'Erreur lors de la planification des notifications');
        setStatus('error');
      }
    };

    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <div className="text-center">
        {status === 'applying' && <p className="text-gray-700">Planification des notifications…</p>}
        {status === 'done' && <p className="text-green-700">Notifications planifiées. Redirection…</p>}
        {status === 'error' && (
          <div className="text-red-700">
            <p>Une erreur est survenue.</p>
            {error && <p className="text-sm mt-2">{error}</p>}
          </div>
        )}
      </div>
    </div>
  );
};

export default ApplyNotification;
