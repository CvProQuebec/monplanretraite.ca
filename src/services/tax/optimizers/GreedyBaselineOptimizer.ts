// Local cash-flow baseline. Simulate each candidate after mandatory withdrawals.
import { simulateYear, type AccountBalances, type Assumptions, type YearDecision } from '../ProjectionEngine';
export interface OptimizeParams {
  registeredOnly?: boolean;
  opening: AccountBalances;
  assumptions: Assumptions;
  horizonYears: number;
  targetNetAnnual: number;   // desired net cash per year
  startCPPAt?: number;       // age to start CPP (default: 70)
  startOASAt?: number;       // age to start OAS (default: 70)
}

export class GreedyBaselineOptimizer {
  static optimize(params: OptimizeParams): YearDecision[] {
    const {
      opening,
      assumptions,
      horizonYears,
      targetNetAnnual,
      startCPPAt = 70,
      startOASAt = 70
    } = params;

    const decisions: YearDecision[] = [];
    let balances: AccountBalances = { ...opening };
    for (let y = 0; y < horizonYears; y++) {
      const age = assumptions.startAge + y;
      const dec: YearDecision = {yearIndex:y,
        startCPP:(assumptions.includeCPP ?? true) && age >= startCPPAt && !balances.cppAnnual,
        startOAS:(assumptions.includeOAS ?? true) && age >= startOASAt && !balances.oasAnnual};
      const run = () => simulateYear(y, age, balances, dec, assumptions);
      let result = run();
      for (const [key, account] of [['withdrawNonReg','nonRegistered'],['withdrawRRSP','rrsp'],
        ['withdrawRRIF','rrif'],['withdrawTFSA','tfsa']] as const) {
        if (params.registeredOnly && (account === 'tfsa' || account === 'nonRegistered')) continue;
        if (result.netCash >= targetNetAnnual) break;
        let lo = result.decisions[key], hi = result.afterGrowth[account];
        if (hi <= lo) continue;
        dec[key] = hi;
        if (run().netCash >= targetNetAnnual) {
          while (hi - lo > 0.01) {
            dec[key] = (lo + hi) / 2;
            if (run().netCash >= targetNetAnnual) hi = dec[key];
            else lo = dec[key];
          }
        }
        dec[key] = hi;
        result = run();
      }
      decisions.push({yearIndex:y, ...result.decisions});
      balances = result.closingBalances;
    }
    return decisions;
  }
}

export default GreedyBaselineOptimizer;
