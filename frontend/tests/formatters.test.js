import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

describe('Frontend Formatters & Utility Functions', () => {
  it('FMT-01: Formats dates cleanly from ISO strings', () => {
    const formatDate = (dateStr) => {
      if (!dateStr) return 'N/A';
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    };

    assert.equal(formatDate(null), 'N/A');
    assert.equal(formatDate(''), 'N/A');
    assert.equal(typeof formatDate('2026-11-27T00:00:00Z'), 'string');
    assert.match(formatDate('2026-11-27T00:00:00Z'), /Nov\s+27,\s+2026/);
  });

  it('FMT-02: Formats currency values to 2 decimal places with $ prefix', () => {
    const formatCurrency = (val) => `$${Number(val || 0).toFixed(2)}`;

    assert.equal(formatCurrency(0), '$0.00');
    assert.equal(formatCurrency(1250), '$1250.00');
    assert.equal(formatCurrency(49.994), '$49.99');
    assert.equal(formatCurrency(null), '$0.00');
  });

  it('FMT-03: Status badge classes map accurately to workflow status', () => {
    const getStatusPill = (status) => {
      switch (status) {
        case 'DELIVERED':
        case 'PAID':
        case 'APPROVED':
        case 'AVAILABLE':
          return 'ff-pill-success';
        case 'IN_TRANSIT':
        case 'OUT_FOR_DELIVERY':
        case 'ON_TRIP':
        case 'IN_PROGRESS':
          return 'ff-pill-primary';
        case 'BOOKED':
        case 'PENDING':
        case 'SCHEDULED':
          return 'ff-pill-warning';
        case 'CANCELLED':
        case 'REJECTED':
        case 'FAILED_DELIVERY':
        case 'OVERDUE':
          return 'ff-pill-danger';
        default:
          return 'ff-pill-secondary';
      }
    };

    assert.equal(getStatusPill('DELIVERED'), 'ff-pill-success');
    assert.equal(getStatusPill('IN_TRANSIT'), 'ff-pill-primary');
    assert.equal(getStatusPill('BOOKED'), 'ff-pill-warning');
    assert.equal(getStatusPill('FAILED_DELIVERY'), 'ff-pill-danger');
  });
});
