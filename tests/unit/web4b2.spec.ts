import { expect, it } from 'vitest';
import labels from '../../src/features/retirement/translations/calculator.en.json';
import { permits, toolRoute } from '../../src/config/planAccess';

it('preserves numbers and retirement account names in the calculator copy', () => {
  const terms = { FERR:'RRIF', REER:'RRSP', CELI:'TFSA', CELIAPP:'FHSA', RVDAA:'ALDA',
    RRQ:'QPP', RPC:'CPP', SRG:'GIS', SV:'OAS', RAP:'HBP', RPA:'RPP', RPAC:'PRPP', RPDB:'DPSP', SADC:'CDIC' };
  for (const [fr, en] of Object.entries(labels)) {
    expect(en.trim(), fr).not.toBe('');
    expect(fr + en).not.toMatch(/Ã.|â€|ï¸|�/);
    expect(en.replace(/\D/g, ''), fr).toEqual(fr.replace(/\D/g, ''));
    for (const [term, equivalent] of Object.entries(terms)) {
      if (fr.split(/[^A-Za-z]+/).includes(term)) expect(en, fr).toContain(equivalent);
    }
  }
});

it('keeps both withdrawal tools separate in both languages', () => {
  for (const path of ['/sequence-retrait', '/withdrawal-sequence']) {
    expect(toolRoute(path)?.plan).toBe('professional');
  }
  for (const path of ['/planification-retrait-dynamique', '/dynamic-withdrawal']) {
    const plan = toolRoute(path)!.plan;
    expect(permits('professional', plan)).toBe(false);
    expect(permits('expert', plan)).toBe(true);
  }
});

it('preserves the original French URLs and provides distinct English URLs', () => {
  for (const [fr,en] of [['/celiapp','/en/fhsa'],['/rvdaa','/en/alda']]) {
    expect(toolRoute(fr)?.english).toBe(false);
    expect(toolRoute(en)).toEqual({ ...toolRoute(fr), english: true });
  }
});
