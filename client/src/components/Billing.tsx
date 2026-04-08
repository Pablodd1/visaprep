import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

interface Invoice {
  id: string;
  clientId: string;
  clientName: string;
  invoiceNumber: string;
  amount: number;
  description: string;
  status: 'DRAFT' | 'SENT' | 'PAID' | 'OVERDUE' | 'CANCELLED';
  issueDate: string;
  dueDate: string;
  paidDate?: string;
  paymentMethod?: string;
  isTrustAccount: boolean;
}

interface Client {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
}

interface Payment {
  id: string;
  invoiceId: string;
  amount: number;
  date: string;
  method: string;
  notes?: string;
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const statusColors: Record<string, string> = {
  DRAFT: 'bg-gray-100 text-gray-800',
  SENT: 'bg-blue-100 text-blue-800',
  PAID: 'bg-green-100 text-green-800',
  OVERDUE: 'bg-red-100 text-red-800',
  CANCELLED: 'bg-gray-100 text-gray-500',
};

export default function Billing() {
  const { token } = useAuth();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'invoices' | 'trust' | 'stats'>('invoices');
  const [showModal, setShowModal] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [formData, setFormData] = useState({
    clientId: '',
    amount: '',
    description: '',
    dueDate: '',
    isTrustAccount: false,
  });

  // Mock data for demonstration - in production this would come from the API
  useEffect(() => {
    fetchClients();
    loadMockInvoices();
  }, []);

  const fetchClients = async () => {
    try {
      const response = await fetch(`${API_URL}/api/clients`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          setClients(result.data);
        }
      }
    } catch (error) {
      console.error('Failed to fetch clients:', error);
    }
  };

  const loadMockInvoices = () => {
    // Mock data for demonstration
    const mockInvoices: Invoice[] = [
      {
        id: '1',
        clientId: 'c1',
        clientName: 'Maria Garcia',
        invoiceNumber: 'INV-2024-001',
        amount: 2500.00,
        description: 'I-485 Adjustment of Status - Attorney Fees',
        status: 'PAID',
        issueDate: '2024-01-15',
        dueDate: '2024-02-15',
        paidDate: '2024-01-20',
        paymentMethod: 'Credit Card',
        isTrustAccount: false,
      },
      {
        id: '2',
        clientId: 'c2',
        clientName: 'Juan Rodriguez',
        invoiceNumber: 'INV-2024-002',
        amount: 3500.00,
        description: 'Asylum Application - Attorney Fees',
        status: 'SENT',
        issueDate: '2024-02-01',
        dueDate: '2024-03-01',
        isTrustAccount: false,
      },
      {
        id: '3',
        clientId: 'c3',
        clientName: 'Chen Wei',
        invoiceNumber: 'TRUST-2024-001',
        amount: 5000.00,
        description: 'Trust Account Retainer - EB-5 Investment',
        status: 'PAID',
        issueDate: '2024-01-10',
        dueDate: '2024-01-10',
        paidDate: '2024-01-10',
        paymentMethod: 'Wire Transfer',
        isTrustAccount: true,
      },
      {
        id: '4',
        clientId: 'c1',
        clientName: 'Maria Garcia',
        invoiceNumber: 'INV-2024-003',
        amount: 500.00,
        description: 'Filing Fees - I-765 Work Authorization',
        status: 'OVERDUE',
        issueDate: '2024-02-10',
        dueDate: '2024-02-24',
        isTrustAccount: false,
      },
      {
        id: '5',
        clientId: 'c4',
        clientName: 'Ahmed Hassan',
        invoiceNumber: 'INV-2024-004',
        amount: 1800.00,
        description: 'Naturalization Application - N-400',
        status: 'DRAFT',
        issueDate: '2024-03-01',
        dueDate: '2024-04-01',
        isTrustAccount: false,
      },
    ];

    setInvoices(mockInvoices);
    setIsLoading(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const client = clients.find((c) => c.id === formData.clientId);
    if (!client) return;

    const newInvoice: Invoice = {
      id: Date.now().toString(),
      clientId: formData.clientId,
      clientName: `${client.firstName} ${client.lastName}`,
      invoiceNumber: `INV-2024-${String(invoices.length + 1).padStart(3, '0')}`,
      amount: parseFloat(formData.amount),
      description: formData.description,
      status: 'DRAFT',
      issueDate: new Date().toISOString().split('T')[0],
      dueDate: formData.dueDate,
      isTrustAccount: formData.isTrustAccount,
    };

    setInvoices([...invoices, newInvoice]);
    setShowModal(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      clientId: '',
      amount: '',
      description: '',
      dueDate: '',
      isTrustAccount: false,
    });
    setEditingInvoice(null);
  };

  const updateInvoiceStatus = (invoiceId: string, newStatus: Invoice['status']) => {
    setInvoices(invoices.map((inv) =>
      inv.id === invoiceId ? { ...inv, status: newStatus } : inv
    ));
  };

  const deleteInvoice = (invoiceId: string) => {
    if (!confirm('Are you sure you want to delete this invoice?')) return;
    setInvoices(invoices.filter((inv) => inv.id !== invoiceId));
  };

  const getStats = () => {
    const totalRevenue = invoices
      .filter((inv) => inv.status === 'PAID' && !inv.isTrustAccount)
      .reduce((sum, inv) => sum + inv.amount, 0);

    const outstanding = invoices
      .filter((inv) => (inv.status === 'SENT' || inv.status === 'OVERDUE') && !inv.isTrustAccount)
      .reduce((sum, inv) => sum + inv.amount, 0);

    const trustBalance = invoices
      .filter((inv) => inv.isTrustAccount && inv.status === 'PAID')
      .reduce((sum, inv) => sum + inv.amount, 0);

    const overdue = invoices
      .filter((inv) => inv.status === 'OVERDUE' && !inv.isTrustAccount)
      .reduce((sum, inv) => sum + inv.amount, 0);

    return { totalRevenue, outstanding, trustBalance, overdue };
  };

  const stats = getStats();

  const filteredInvoices = invoices.filter((inv) => {
    if (activeTab === 'trust') return inv.isTrustAccount;
    return true;
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto py-12 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading billing data...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <h2 className="text-2xl font-bold mb-4 md:mb-0">💰 Billing & Invoicing</h2>
        
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
        >
          + Create Invoice
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-500 text-sm">Total Revenue</p>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(stats.totalRevenue)}</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-500 text-sm">Outstanding</p>
          <p className="text-2xl font-bold text-blue-600">{formatCurrency(stats.outstanding)}</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-500 text-sm">Trust Account</p>
          <p className="text-2xl font-bold text-purple-600">{formatCurrency(stats.trustBalance)}</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-500 text-sm">Overdue</p>
          <p className="text-2xl font-bold text-red-600">{formatCurrency(stats.overdue)}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-4 mb-6">
        <button
          onClick={() => setActiveTab('invoices')}
          className={`px-4 py-2 rounded-lg font-medium ${
            activeTab === 'invoices'
              ? 'bg-primary-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          All Invoices
        </button>
        <button
          onClick={() => setActiveTab('trust')}
          className={`px-4 py-2 rounded-lg font-medium ${
            activeTab === 'trust'
              ? 'bg-primary-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Trust Account
        </button>
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Invoice #</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Client</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Due Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredInvoices.map((invoice) => (
              <tr key={invoice.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  {invoice.invoiceNumber}
                  {invoice.isTrustAccount && (
                    <span className="ml-2 px-2 py-0.5 text-xs bg-purple-100 text-purple-800 rounded">
                      TRUST
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">{invoice.clientName}</td>
                <td className="px-6 py-4 text-sm max-w-xs truncate">{invoice.description}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  {formatCurrency(invoice.amount)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[invoice.status]}`}>
                    {invoice.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  {new Date(invoice.dueDate).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <div className="flex space-x-2">
                    {invoice.status === 'DRAFT' && (
                      <>
                        <button
                          onClick={() => updateInvoiceStatus(invoice.id, 'SENT')}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          Send
                        </button>
                        <button
                          onClick={() => deleteInvoice(invoice.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Delete
                        </button>
                      </>
                    )}
                    {invoice.status === 'SENT' && (
                      <>
                        <button
                          onClick={() => updateInvoiceStatus(invoice.id, 'PAID')}
                          className="text-green-600 hover:text-green-900"
                        >
                          Mark Paid
                        </button>
                        <button
                          onClick={() => updateInvoiceStatus(invoice.id, 'OVERDUE')}
                          className="text-amber-600 hover:text-amber-900"
                        >
                          Mark Overdue
                        </button>
                      </>
                    )}
                    {invoice.status === 'OVERDUE' && (
                      <button
                        onClick={() => updateInvoiceStatus(invoice.id, 'PAID')}
                        className="text-green-600 hover:text-green-900"
                      >
                        Mark Paid
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filteredInvoices.length === 0 && (
              <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                  No invoices found. Create your first invoice to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Create Invoice Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-lg w-full">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold">Create Invoice</h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Client *
                  </label>
                  <select
                    required
                    value={formData.clientId}
                    onChange={(e) => setFormData({ ...formData, clientId: e.target.value })}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-2 border"
                  >
                    <option value="">-- Select a client --</option>
                    {clients.map((client) => (
                      <option key={client.id} value={client.id}>
                        {client.firstName} {client.lastName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="e.g., I-485 Adjustment of Status"
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-2 border"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Amount *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={formData.amount}
                      onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                      placeholder="0.00"
                      className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-2 border"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Due Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.dueDate}
                      onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                      className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-2 border"
                    />
                  </div>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isTrustAccount"
                    checked={formData.isTrustAccount}
                    onChange={(e) => setFormData({ ...formData, isTrustAccount: e.target.checked })}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <label htmlFor="isTrustAccount" className="ml-2 text-sm text-gray-700">
                    Trust Account Transaction
                  </label>
                </div>

                <div className="flex justify-end space-x-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                  >
                    Create Invoice
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
