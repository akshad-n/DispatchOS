import { useState, useEffect, useCallback } from 'react';
import {
  FileText,
  DollarSign,
  Download,
  CreditCard,
  CheckCircle2,
  Clock,
  AlertTriangle,
  RefreshCw,
  Eye,
  Truck,
  Building,
} from 'lucide-react';
import { invoiceService } from '../services/invoiceService';
import { paymentService } from '../services/paymentService';
import { DataTable } from '../components/DataTable';
import { Modal } from '../components/Modal';
import { SkeletonTable } from '../components/Skeleton';
import { useToast } from '../hooks/useToast';
import { formatDate } from '../utils/formatters';

const PAYMENT_METHODS = [
  { value: 'CREDIT_CARD', label: 'Credit / Debit Card' },
  { value: 'BANK_TRANSFER', label: 'Direct Bank Wire (ACH)' },
  { value: 'UPI', label: 'UPI / Digital Instant' },
  { value: 'CORPORATE_ACCOUNT', label: 'Corporate Billing Line' },
];

export function CustomerInvoicesPage() {
  const toast = useToast();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');

  // Selected Invoice Modal
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  // Pay Modal
  const [payTarget, setPayTarget] = useState(null);
  const [payMethod, setPayMethod] = useState('CREDIT_CARD');
  const [paying, setPaying] = useState(false);

  // PDF Downloading State
  const [downloadingId, setDownloadingId] = useState(null);

  const loadInvoices = useCallback(
    async (page = 0) => {
      setLoading(true);
      try {
        const res = await invoiceService.getInvoices({
          paymentStatus: statusFilter || undefined,
          page,
          size: 10,
        });
        setInvoices(res.data.content || []);
        setTotalElements(res.data.totalElements || 0);
        setTotalPages(res.data.totalPages || 1);
        setCurrentPage(res.data.number || 0);
      } catch (err) {
        toast.error(err.response?.data?.message || err.message || 'Failed to load invoices');
      } finally {
        setLoading(false);
      }
    },
    [statusFilter, toast]
  );

  useEffect(() => {
    loadInvoices(0);
  }, [loadInvoices]);

  const handleDownloadPdf = async (invoice, e) => {
    if (e) e.stopPropagation();
    setDownloadingId(invoice.id);
    try {
      await invoiceService.downloadInvoicePdf(invoice.id, invoice.invoiceNumber);
      toast.success(`Downloaded official PDF for ${invoice.invoiceNumber}`);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'PDF download failed');
    } finally {
      setDownloadingId(null);
    }
  };

  const handlePay = async (e) => {
    e.preventDefault();
    if (!payTarget) return;

    setPaying(true);
    try {
      await paymentService.recordPayment({
        invoiceId: payTarget.id,
        amount: payTarget.totalAmount,
        paymentMethod: payMethod,
        notes: `Customer settlement for ${payTarget.invoiceNumber} via ${payMethod}`,
      });
      toast.success(`Payment of $${Number(payTarget.totalAmount).toFixed(2)} recorded successfully!`);
      setPayTarget(null);
      setSelectedInvoice(null);
      loadInvoices(currentPage);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Payment processing failed');
    } finally {
      setPaying(false);
    }
  };

  const columns = [
    {
      header: 'Invoice #',
      accessor: 'invoiceNumber',
      cell: (row) => (
        <div>
          <strong style={{ color: 'var(--ff-primary)' }}>{row.invoiceNumber}</strong>
          {row.trackingNumber && (
            <div style={{ fontSize: '0.75rem', color: 'var(--ff-slate-500)' }}>
              Shipment: {row.trackingNumber}
            </div>
          )}
        </div>
      ),
    },
    {
      header: 'Customer',
      accessor: 'customerName',
      cell: (row) => (
        <div style={{ fontSize: '0.85rem' }}>
          <div style={{ fontWeight: 600 }}>{row.customerName}</div>
          <div style={{ color: 'var(--ff-slate-500)', fontSize: '0.75rem' }}>{row.customerEmail}</div>
        </div>
      ),
    },
    {
      header: 'Issue / Due Date',
      cell: (row) => (
        <div style={{ fontSize: '0.8rem' }}>
          <div>Issued: {formatDate(row.issueDate)}</div>
          <div style={{ color: 'var(--ff-slate-500)' }}>Due: {formatDate(row.dueDate)}</div>
        </div>
      ),
    },
    {
      header: 'Subtotal / Tax',
      cell: (row) => (
        <div style={{ fontSize: '0.8rem' }}>
          <div>${Number(row.subtotal || 0).toFixed(2)}</div>
          <div style={{ color: 'var(--ff-slate-500)' }}>+${Number(row.tax || 0).toFixed(2)} tax</div>
        </div>
      ),
    },
    {
      header: 'Total Amount',
      accessor: 'totalAmount',
      cell: (row) => (
        <span style={{ fontWeight: 800, fontSize: '0.95rem', color: '#0f172a' }}>
          ${Number(row.totalAmount || 0).toFixed(2)}
        </span>
      ),
    },
    {
      header: 'Status',
      accessor: 'paymentStatus',
      cell: (row) => {
        let pill = 'ff-pill-primary';
        if (row.paymentStatus === 'PAID') pill = 'ff-pill-success';
        if (row.paymentStatus === 'OVERDUE') pill = 'ff-pill-danger';
        if (row.paymentStatus === 'PENDING') pill = 'ff-pill-warning';
        return <span className={`ff-pill ${pill}`}>{row.paymentStatus}</span>;
      },
    },
    {
      header: 'Actions',
      cell: (row) => (
        <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'flex-end' }}>
          <button
            className="ff-btn ff-btn-outline"
            style={{ padding: '0.3rem 0.5rem', fontSize: '0.75rem' }}
            onClick={() => setSelectedInvoice(row)}
            title="View Details"
          >
            <Eye size={14} />
          </button>
          <button
            className="ff-btn ff-btn-outline"
            style={{ padding: '0.3rem 0.5rem', fontSize: '0.75rem' }}
            onClick={(e) => handleDownloadPdf(row, e)}
            disabled={downloadingId === row.id}
            title="Download PDF"
          >
            <Download size={14} />
          </button>
          {row.paymentStatus !== 'PAID' && (
            <button
              className="ff-btn ff-btn-primary"
              style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
              onClick={() => setPayTarget(row)}
            >
              Pay Now
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.5rem',
        }}
      >
        <div>
          <h1 className="ff-page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileText size={28} style={{ color: 'var(--ff-primary)' }} />
            Invoices & Billing History
          </h1>
          <p className="ff-page-subtitle">
            Review official freight invoices, issue dates, payment status, and download enterprise PDF receipts.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <select
            className="ff-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ minWidth: '150px' }}
          >
            <option value="">All Statuses</option>
            <option value="PAID">Paid</option>
            <option value="PENDING">Pending</option>
            <option value="OVERDUE">Overdue</option>
          </select>
          <button className="ff-btn ff-btn-outline" onClick={() => loadInvoices(currentPage)}>
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem',
          marginBottom: '1.5rem',
        }}
      >
        <div className="ff-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem' }}>
          <div style={{ padding: '0.75rem', borderRadius: '0.5rem', background: '#eff6ff', color: '#2563eb' }}>
            <FileText size={22} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--ff-slate-500)', textTransform: 'uppercase' }}>
              Total Invoices
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: 700 }}>{totalElements}</div>
          </div>
        </div>

        <div className="ff-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem' }}>
          <div style={{ padding: '0.75rem', borderRadius: '0.5rem', background: '#ecfdf5', color: '#10b981' }}>
            <CheckCircle2 size={22} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--ff-slate-500)', textTransform: 'uppercase' }}>
              Paid Invoices
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: 700 }}>
              {invoices.filter((i) => i.paymentStatus === 'PAID').length}
            </div>
          </div>
        </div>

        <div className="ff-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem' }}>
          <div style={{ padding: '0.75rem', borderRadius: '0.5rem', background: '#fffbeb', color: '#f59e0b' }}>
            <Clock size={22} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--ff-slate-500)', textTransform: 'uppercase' }}>
              Pending Invoices
            </div>
            <div style={{ fontSize: '1.4rem', fontWeight: 700 }}>
              {invoices.filter((i) => i.paymentStatus !== 'PAID').length}
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <SkeletonTable rows={5} columns={6} />
      ) : (
        <DataTable
          columns={columns}
          data={invoices}
          page={currentPage}
          totalPages={totalPages}
          onPageChange={(p) => loadInvoices(p)}
          emptyMessage="No invoices found in your billing history."
        />
      )}

      {/* Invoice Details Modal */}
      {selectedInvoice && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedInvoice(null)}
          title={`Invoice ${selectedInvoice.invoiceNumber}`}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Header Status Banner */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '1rem',
                borderRadius: '0.5rem',
                background: selectedInvoice.paymentStatus === 'PAID' ? '#ecfdf5' : '#eff6ff',
                border: `1px solid ${selectedInvoice.paymentStatus === 'PAID' ? '#a7f3d0' : '#bfdbfe'}`,
              }}
            >
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--ff-slate-500)' }}>INVOICE STATUS</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>
                  {selectedInvoice.paymentStatus}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--ff-slate-500)' }}>TOTAL DUE</div>
                <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--ff-primary)' }}>
                  ${Number(selectedInvoice.totalAmount || 0).toFixed(2)}
                </div>
              </div>
            </div>

            {/* Bill Details */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontSize: '0.85rem' }}>
              <div>
                <strong>Billed To:</strong>
                <div>{selectedInvoice.customerName}</div>
                <div style={{ color: 'var(--ff-slate-500)' }}>{selectedInvoice.customerEmail}</div>
                <div style={{ color: 'var(--ff-slate-500)' }}>{selectedInvoice.customerPhone}</div>
              </div>
              <div>
                <strong>Dates:</strong>
                <div>Issued: {formatDate(selectedInvoice.issueDate)}</div>
                <div>Due: {formatDate(selectedInvoice.dueDate)}</div>
                {selectedInvoice.trackingNumber && (
                  <div style={{ color: 'var(--ff-slate-500)', marginTop: '0.25rem' }}>
                    Shipment Tracking: {selectedInvoice.trackingNumber}
                  </div>
                )}
              </div>
            </div>

            {/* Breakdown */}
            <div
              style={{
                borderTop: '1px solid var(--ff-slate-200)',
                paddingTop: '0.75rem',
                fontSize: '0.85rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.4rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Subtotal (Base Freight & Handling):</span>
                <span>${Number(selectedInvoice.subtotal || 0).toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--ff-slate-500)' }}>
                <span>Standard Logistics Surcharge & Tax:</span>
                <span>${Number(selectedInvoice.tax || 0).toFixed(2)}</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontWeight: 800,
                  fontSize: '1rem',
                  borderTop: '1px dashed var(--ff-slate-200)',
                  paddingTop: '0.5rem',
                  marginTop: '0.25rem',
                }}
              >
                <span>Total Amount:</span>
                <span style={{ color: 'var(--ff-primary)' }}>
                  ${Number(selectedInvoice.totalAmount || 0).toFixed(2)}
                </span>
              </div>
            </div>

            {/* Action buttons */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
              <button
                className="ff-btn ff-btn-outline"
                onClick={() => handleDownloadPdf(selectedInvoice)}
                disabled={downloadingId === selectedInvoice.id}
              >
                <Download size={16} />
                Download PDF
              </button>
              {selectedInvoice.paymentStatus !== 'PAID' && (
                <button
                  className="ff-btn ff-btn-primary"
                  onClick={() => {
                    setPayTarget(selectedInvoice);
                    setSelectedInvoice(null);
                  }}
                >
                  <CreditCard size={16} />
                  Proceed to Payment
                </button>
              )}
            </div>
          </div>
        </Modal>
      )}

      {/* Pay Modal */}
      {payTarget && (
        <Modal
          isOpen={true}
          onClose={() => setPayTarget(null)}
          title={`Pay Invoice ${payTarget.invoiceNumber}`}
        >
          <form onSubmit={handlePay} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ padding: '0.75rem', borderRadius: '0.5rem', background: '#eff6ff', fontSize: '0.85rem' }}>
              <div>
                Amount Due: <strong>${Number(payTarget.totalAmount || 0).toFixed(2)}</strong>
              </div>
              <div style={{ color: 'var(--ff-slate-500)' }}>
                Customer: {payTarget.customerName} ({payTarget.customerEmail})
              </div>
            </div>

            <div>
              <label className="ff-label" style={{ fontWeight: 600 }}>Select Payment Method</label>
              <select
                className="ff-select"
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value)}
                style={{ width: '100%' }}
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ fontSize: '0.8rem', color: 'var(--ff-slate-500)', lineHeight: 1.4 }}>
              Payment will generate a secure corporate transaction reference and mark this invoice and connected shipment as fully paid.
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
              <button
                type="button"
                className="ff-btn ff-btn-outline"
                onClick={() => setPayTarget(null)}
                disabled={paying}
              >
                Cancel
              </button>
              <button type="submit" className="ff-btn ff-btn-primary" disabled={paying}>
                {paying ? 'Processing...' : `Confirm $${Number(payTarget.totalAmount || 0).toFixed(2)} Payment`}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
