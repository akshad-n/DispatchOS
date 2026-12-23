import apiClient from './apiClient';

export const invoiceService = {
  async getInvoices(params = {}) {
    const res = await apiClient.get('/invoices', { params });
    return res.data;
  },

  async getInvoiceById(id) {
    const res = await apiClient.get(`/invoices/${id}`);
    return res.data;
  },

  async getInvoiceByNumber(invoiceNumber) {
    const res = await apiClient.get(`/invoices/number/${invoiceNumber}`);
    return res.data;
  },

  async createInvoice(data) {
    const res = await apiClient.post('/invoices', data);
    return res.data;
  },

  async markInvoicePaid(id) {
    const res = await apiClient.put(`/invoices/${id}/pay`);
    return res.data;
  },

  async downloadInvoicePdf(id, invoiceNumber) {
    const response = await apiClient.get(`/invoices/${id}/pdf`, {
      responseType: 'blob',
    });
    const blob = new Blob([response.data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `FleetFlow-Invoice-${invoiceNumber || id}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.parentNode.removeChild(link);
    window.URL.revokeObjectURL(url);
  },
};
