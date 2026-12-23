import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

describe('Frontend Dashboard & Analytics Aggregations', () => {
  it('DASH-01: Calculates net profit correctly from gross revenue and expenses', () => {
    const computeNetProfit = (revenue, expenses) => (Number(revenue || 0) - Number(expenses || 0)).toFixed(2);

    assert.equal(computeNetProfit(15000, 4500), '10500.00');
    assert.equal(computeNetProfit(2000, 3500), '-1500.00');
    assert.equal(computeNetProfit(null, 500), '-500.00');
  });

  it('DASH-02: Computes fleet utilization percentage safely without division by zero', () => {
    const computeUtilization = (active, total) => {
      if (!total || total <= 0) return 0;
      return Number(((active / total) * 100).toFixed(2));
    };

    assert.equal(computeUtilization(5, 10), 50);
    assert.equal(computeUtilization(0, 10), 0);
    assert.equal(computeUtilization(3, 0), 0);
    assert.equal(computeUtilization(7, 8), 87.5);
  });
});
