import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

describe('Frontend Public Tracking & Data Privacy Sanitization', () => {
  it('TRACK-01: Ensures public tracking payload excludes customer PII (phone, email, billing address)', () => {
    const sanitizeForPublicTracking = (shipment) => ({
      trackingNumber: shipment.trackingNumber,
      status: shipment.status,
      originCity: shipment.pickupAddress?.split(',')[0]?.trim() || 'Origin Hub',
      destinationCity: shipment.destinationAddress?.split(',')[0]?.trim() || 'Destination Hub',
      expectedDeliveryDate: shipment.expectedDeliveryDate,
      history: (shipment.history || []).map((h) => ({
        status: h.status,
        location: h.location,
        timestamp: h.updatedAt,
      })),
    });

    const rawShipment = {
      trackingNumber: 'FF-20261127-123456',
      status: 'IN_TRANSIT',
      pickupAddress: 'Chicago, IL 60601',
      destinationAddress: 'Detroit, MI 48201',
      customerPhone: '+1-555-0199',
      customerEmail: 'secret@personal.com',
      billingAddress: '123 Private St',
      expectedDeliveryDate: '2026-11-30',
      history: [{ status: 'PICKED_UP', location: 'Chicago Terminal', updatedAt: '2026-11-27T10:00:00Z' }],
    };

    const publicView = sanitizeForPublicTracking(rawShipment);

    assert.equal(publicView.trackingNumber, 'FF-20261127-123456');
    assert.equal(publicView.customerPhone, undefined);
    assert.equal(publicView.customerEmail, undefined);
    assert.equal(publicView.billingAddress, undefined);
    assert.equal(publicView.history.length, 1);
  });

  it('TRACK-02: Validates permitted tracking timeline status progression order', () => {
    const WORKFLOW_ORDER = [
      'BOOKED',
      'APPROVED',
      'ASSIGNED',
      'PICKED_UP',
      'IN_TRANSIT',
      'OUT_FOR_DELIVERY',
      'DELIVERED',
    ];

    const getStageIndex = (status) => WORKFLOW_ORDER.indexOf(status);

    assert.equal(getStageIndex('BOOKED'), 0);
    assert.equal(getStageIndex('DELIVERED'), 6);
    assert.ok(getStageIndex('IN_TRANSIT') > getStageIndex('ASSIGNED'));
  });
});
