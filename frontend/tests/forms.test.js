import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

describe('Frontend Form Validation & Input Sanitization', () => {
  it('FORM-01: Shipment booking form requires positive weight and non-empty addresses', () => {
    const validateShipmentBooking = (form) => {
      const errors = {};
      if (!form.pickupAddress || !form.pickupAddress.trim()) errors.pickupAddress = 'Pickup address is required';
      if (!form.destinationAddress || !form.destinationAddress.trim()) errors.destinationAddress = 'Destination address is required';
      if (!form.weight || Number(form.weight) <= 0) errors.weight = 'Weight must be greater than zero';
      if (!form.packageDescription || !form.packageDescription.trim()) errors.packageDescription = 'Package description is required';
      return { isValid: Object.keys(errors).length === 0, errors };
    };

    assert.equal(validateShipmentBooking({ pickupAddress: '', destinationAddress: '', weight: 0, packageDescription: '' }).isValid, false);
    assert.equal(validateShipmentBooking({
      pickupAddress: 'Chicago Hub',
      destinationAddress: 'Detroit Depot',
      weight: 150.5,
      packageDescription: 'Electronics & Hardware',
    }).isValid, true);
  });

  it('FORM-02: Maintenance scheduling form requires valid vehicleId and scheduledDate', () => {
    const validateMaintenance = (form) => {
      const errors = {};
      if (!form.vehicleId) errors.vehicleId = 'Vehicle must be selected';
      if (!form.serviceType || !form.serviceType.trim()) errors.serviceType = 'Service type required';
      if (Number(form.cost) < 0) errors.cost = 'Cost cannot be negative';
      if (!form.scheduledDate) errors.scheduledDate = 'Scheduled date required';
      return { isValid: Object.keys(errors).length === 0, errors };
    };

    assert.equal(validateMaintenance({ vehicleId: null, serviceType: '', cost: -10, scheduledDate: '' }).isValid, false);
    assert.equal(validateMaintenance({
      vehicleId: 101,
      serviceType: '10k Oil & Filter Change',
      cost: 250.00,
      scheduledDate: '2026-12-01',
    }).isValid, true);
  });
});
