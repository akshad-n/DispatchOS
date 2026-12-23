import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

describe('Frontend API Error Envelope & Network Handling', () => {
  it('ERR-01: Extracts user-friendly error message from standard FleetFlow backend error envelope', () => {
    const extractErrorMessage = (error) => {
      if (error?.response?.data?.message) {
        return error.response.data.message;
      }
      if (error?.response?.data?.data && typeof error.response.data.data === 'object') {
        const firstField = Object.values(error.response.data.data)[0];
        if (firstField) return String(firstField);
      }
      if (error?.message) {
        return error.message;
      }
      return 'An unexpected error occurred. Please try again.';
    };

    const backendError = {
      response: {
        data: {
          success: false,
          message: 'Vehicle is currently assigned to active trip and cannot be deleted',
          data: null,
        },
      },
    };
    assert.equal(extractErrorMessage(backendError), 'Vehicle is currently assigned to active trip and cannot be deleted');

    const networkError = { message: 'Network Error: Connection refused' };
    assert.equal(extractErrorMessage(networkError), 'Network Error: Connection refused');

    const unknownError = {};
    assert.equal(extractErrorMessage(unknownError), 'An unexpected error occurred. Please try again.');
  });
});
