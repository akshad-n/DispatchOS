import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

describe('Frontend Search & Filtering Logic', () => {
  const sampleVehicles = [
    { id: 1, registrationNumber: 'IL-TRK-101', status: 'AVAILABLE', vehicleType: 'TRUCK' },
    { id: 2, registrationNumber: 'IL-VAN-202', status: 'ON_TRIP', vehicleType: 'VAN' },
    { id: 3, registrationNumber: 'IL-TRL-303', status: 'MAINTENANCE', vehicleType: 'TRAILER' },
    { id: 4, registrationNumber: 'IN-TRK-404', status: 'AVAILABLE', vehicleType: 'TRUCK' },
  ];

  it('FILTER-01: Filters vehicles by search query on registration number', () => {
    const filterVehicles = (list, query) =>
      list.filter((v) => v.registrationNumber.toLowerCase().includes((query || '').toLowerCase().trim()));

    assert.equal(filterVehicles(sampleVehicles, 'VAN').length, 1);
    assert.equal(filterVehicles(sampleVehicles, 'TRK').length, 2);
    assert.equal(filterVehicles(sampleVehicles, 'NONEXISTENT').length, 0);
  });

  it('FILTER-02: Filters vehicles by status and vehicle type', () => {
    const filterByAttributes = (list, { status, type }) =>
      list.filter((v) => (!status || v.status === status) && (!type || v.vehicleType === type));

    assert.equal(filterByAttributes(sampleVehicles, { status: 'AVAILABLE', type: 'TRUCK' }).length, 2);
    assert.equal(filterByAttributes(sampleVehicles, { status: 'ON_TRIP', type: 'TRUCK' }).length, 0);
    assert.equal(filterByAttributes(sampleVehicles, { status: 'MAINTENANCE', type: '' }).length, 1);
  });
});
