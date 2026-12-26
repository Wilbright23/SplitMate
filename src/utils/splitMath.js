import { toCents, fromCents, round2 } from './currency';

/**
 * Splits totalAmount equally among participantIds using exact integer cents.
 * Remainder cents (e.g., $100 / 3 = $33.34, $33.33, $33.33) are distributed
 * one cent at a time to the first participants so the sum matches EXACTLY.
 */
export function calculateEqualSplits(totalAmount, participantIds) {
  const totalCents = toCents(totalAmount);
  const count = participantIds.length;
  if (count === 0 || totalCents <= 0) {
    return participantIds.map((userId) => ({ userId, amount: 0 }));
  }

  const base = Math.floor(totalCents / count);
  const remainder = totalCents % count;

  return participantIds.map((userId, index) => ({
    userId,
    amount: fromCents(base + (index < remainder ? 1 : 0)),
  }));
}

/**
 * Converts percentage values into exact cent shares that sum to totalAmount.
 * Uses the Largest Remainder Method so rounding never causes a cent mismatch.
 */
export function calculatePercentageSplits(totalAmount, participantIds, percentagesByUser) {
  const totalCents = toCents(totalAmount);
  if (participantIds.length === 0 || totalCents <= 0) {
    return participantIds.map((userId) => ({
      userId,
      percentage: Number(percentagesByUser[userId]) || 0,
      amount: 0,
    }));
  }

  const rawItems = participantIds.map((userId, index) => {
    const pct = Number(percentagesByUser[userId]) || 0;
    const exactCents = (totalCents * pct) / 100;
    const floored = Math.floor(exactCents);
    return {
      userId,
      index,
      percentage: round2(pct),
      floored,
      fraction: exactCents - floored,
    };
  });

  const flooredSum = rawItems.reduce((sum, item) => sum + item.floored, 0);
  let leftover = totalCents - flooredSum;

  // Give leftover cents to participants with the largest fractional remainder.
  const sortedByFraction = [...rawItems].sort((a, b) => {
    if (b.fraction !== a.fraction) return b.fraction - a.fraction;
    return a.index - b.index;
  });

  const bonusByUser = {};
  for (let i = 0; i < sortedByFraction.length && leftover > 0; i += 1) {
    bonusByUser[sortedByFraction[i].userId] = (bonusByUser[sortedByFraction[i].userId] || 0) + 1;
    leftover -= 1;
  }

  return rawItems.map((item) => ({
    userId: item.userId,
    percentage: item.percentage,
    amount: fromCents(item.floored + (bonusByUser[item.userId] || 0)),
  }));
}

/**
 * Builds even percentage strings (e.g., 33.34, 33.33, 33.33) summing to exactly 100.00%.
 */
export function buildEvenPercentages(participantIds) {
  const count = participantIds.length;
  if (count === 0) return {};
  const totalBasis = 10000; // 100.00% in hundredths of a percent
  const base = Math.floor(totalBasis / count);
  const remainder = totalBasis % count;

  const result = {};
  participantIds.forEach((userId, index) => {
    const value = (base + (index < remainder ? 1 : 0)) / 100;
    result[userId] = value.toFixed(2);
  });
  return result;
}

/**
 * Builds even exact amount strings summing to totalAmount.
 */
export function buildEvenExactAmounts(totalAmount, participantIds) {
  const splits = calculateEqualSplits(totalAmount, participantIds);
  const result = {};
  splits.forEach(({ userId, amount }) => {
    result[userId] = totalAmount > 0 ? amount.toFixed(2) : '';
  });
  return result;
}

/**
 * Validates and builds final normalized split array for saving to Redux.
 * Returns { splits, error }.
 */
export function validateAndBuildSplits({
  amount,
  splitType,
  participantIds,
  exactAmountsByUser = {},
  percentagesByUser = {},
}) {
  const totalCents = toCents(amount);
  if (totalCents <= 0) {
    return { splits: [], error: 'Expense amount must be greater than zero.' };
  }
  if (!participantIds || participantIds.length === 0) {
    return { splits: [], error: 'Select at least one participant.' };
  }

  if (splitType === 'equal') {
    const splits = calculateEqualSplits(amount, participantIds);
    return { splits, error: '' };
  }

  if (splitType === 'exact') {
    let sumCents = 0;
    const splits = [];
    for (const userId of participantIds) {
      const raw = exactAmountsByUser[userId];
      const num = Number(raw);
      if (raw === '' || raw === undefined || !Number.isFinite(num) || num < 0) {
        return {
          splits: [],
          error: 'Enter a valid non-negative amount for every selected participant.',
        };
      }
      const cents = toCents(num);
      sumCents += cents;
      splits.push({ userId, amount: fromCents(cents) });
    }

    if (sumCents !== totalCents) {
      const diff = fromCents(Math.abs(totalCents - sumCents)).toFixed(2);
      const hint = sumCents < totalCents ? `short by ${diff}` : `over by ${diff}`;
      return {
        splits: [],
        error: `Exact split amounts must equal the total expense (currently ${hint}).`,
      };
    }

    return { splits, error: '' };
  }

  if (splitType === 'percentage') {
    let pctBasisSum = 0;
    for (const userId of participantIds) {
      const raw = percentagesByUser[userId];
      const num = Number(raw);
      if (raw === '' || raw === undefined || !Number.isFinite(num) || num < 0 || num > 100) {
        return {
          splits: [],
          error: 'Enter a valid percentage between 0 and 100 for every selected participant.',
        };
      }
      pctBasisSum += Math.round((num + Number.EPSILON) * 100);
    }

    if (pctBasisSum !== 10000) {
      const totalPct = (pctBasisSum / 100).toFixed(2);
      return {
        splits: [],
        error: `Percentages must add up to exactly 100% (currently ${totalPct}%).`,
      };
    }

    const splits = calculatePercentageSplits(amount, participantIds, percentagesByUser);
    // Double-check cent sum equals total
    const checkSum = splits.reduce((acc, s) => acc + toCents(s.amount), 0);
    if (checkSum !== totalCents) {
      return { splits: [], error: 'Could not reconcile percentage rounding. Please adjust values.' };
    }
    return { splits, error: '' };
  }

  return { splits: [], error: 'Unsupported split type.' };
}
