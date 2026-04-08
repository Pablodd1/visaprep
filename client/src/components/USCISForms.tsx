import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

interface Client {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  dateOfBirth?: string;
  countryOfBirth?: string;
  currentStatus?: string;
  priorityDate?: string;
  caseType: string;
}

interface FormTemplate {
  id: string;
  name: string;
  description: string;
  formNumber: string;
  category: string;
  estimatedTime: string;
  filingFee: string;
  fields: FormField[];
}

interface FormField {
  name: string;
  label: string;
  type: 'text' | 'select' | 'date' | 'checkbox' | 'textarea';
  required: boolean;
  options?: string[];
  mapToClientField?: string;
}

const formTemplates: FormTemplate[] = [
  {
    id: 'i-130',
    name: 'Petition for Alien Relative',
    description: 'Use this form if you are a U.S. citizen or lawful permanent resident (LPR) and you need to establish your relationship to certain alien relatives who wish to immigrate to the United States.',
    formNumber: 'I-130',
    category: 'Family Based',
    estimatedTime: '10-13 months',
    filingFee: '$535',
    fields: [
      { name: 'petitionerName', label: 'Petitioner Full Name', type: 'text', required: true, mapToClientField: 'user.name' },
      { name: 'beneficiaryName', label: 'Beneficiary Full Name', type: 'text', required: true, mapToClientField: 'fullName' },
      { name: 'beneficiaryDOB', label: 'Beneficiary Date of Birth', type: 'date', required: true, mapToClientField: 'dateOfBirth' },
      { name: 'beneficiaryCountry', label: 'Country of Birth', type: 'text', required: true, mapToClientField: 'countryOfBirth' },
      { name: 'relationship', label: 'Relationship to Petitioner', type: 'select', required: true, options: ['Spouse', 'Child', 'Parent', 'Sibling'] },
      { name: 'beneficiaryAddress', label: 'Beneficiary Address Abroad', type: 'textarea', required: true },
      { name: 'priorPetitions', label: 'Have you filed petitions for this beneficiary before?', type: 'select', required: true, options: ['Yes', 'No'] },
    ],
  },
  {
    id: 'i-485',
    name: 'Application to Register Permanent Residence',
    description: 'Use this form to apply for lawful permanent resident status (green card) while inside the United States.',
    formNumber: 'I-485',
    category: 'Adjustment of Status',
    estimatedTime: '8-14 months',
    filingFee: '$1,140 + $85 biometrics',
    fields: [
      { name: 'applicantName', label: 'Applicant Full Name', type: 'text', required: true, mapToClientField: 'fullName' },
      { name: 'aNumber', label: 'A-Number (if any)', type: 'text', required: false },
      { name: 'dob', label: 'Date of Birth', type: 'date', required: true, mapToClientField: 'dateOfBirth' },
      { name: 'countryOfBirth', label: 'Country of Birth', type: 'text', required: true, mapToClientField: 'countryOfBirth' },
      { name: 'nationality', label: 'Nationality', type: 'text', required: true, mapToClientField: 'countryOfBirth' },
      { name: 'entryDate', label: 'Date of Last Entry', type: 'date', required: true },
      { name: 'entryStatus', label: 'Status at Last Entry', type: 'text', required: true, mapToClientField: 'currentStatus' },
      { name: 'currentStatus', label: 'Current Status', type: 'text', required: true, mapToClientField: 'currentStatus' },
      { name: 'priorityDate', label: 'Priority Date (if applicable)', type: 'date', required: false, mapToClientField: 'priorityDate' },
      { name: 'criminalHistory', label: 'Any criminal history?', type: 'select', required: true, options: ['Yes', 'No'] },
    ],
  },
  {
    id: 'i-765',
    name: 'Application for Employment Authorization',
    description: 'Use this form to request work authorization while your green card case is pending.',
    formNumber: 'I-765',
    category: 'Work Authorization',
    estimatedTime: '3-5 months',
    filingFee: '$410 + $85 biometrics (if applicable)',
    fields: [
      { name: 'applicantName', label: 'Applicant Full Name', type: 'text', required: true, mapToClientField: 'fullName' },
      { name: 'otherNames', label: 'Other Names Used', type: 'text', required: false },
      { name: 'ssn', label: 'Social Security Number (if any)', type: 'text', required: false },
      { name: 'aNumber', label: 'A-Number (if any)', type: 'text', required: false },
      { name: 'dob', label: 'Date of Birth', type: 'date', required: true, mapToClientField: 'dateOfBirth' },
      { name: 'countryOfBirth', label: 'Country of Birth', type: 'text', required: true, mapToClientField: 'countryOfBirth' },
      { name: 'nationality', label: 'Nationality', type: 'text', required: true },
      { name: 'maritalStatus', label: 'Marital Status', type: 'select', required: true, options: ['Single', 'Married', 'Divorced', 'Widowed'] },
      { name: 'category', label: 'Eligibility Category', type: 'select', required: true, options: ['(c)(9) Pending I-485', '(c)(8) Asylum Pending', '(a)(5) Asylee', '(c)(10) NACARA'] },
      { name: 'previousEAD', label: 'Have you ever been issued an EAD?', type: 'select', required: true, options: ['Yes', 'No'] },
    ],
  },
  {
    id: 'i-864',
    name: 'Affidavit of Support',
    description: 'Use this form to show that the applying immigrant has adequate means of financial support and is not likely to become a public charge.',
    formNumber: 'I-864',
    category: 'Financial Support',
    estimatedTime: 'N/A (filed with I-485)',
    filingFee: '$0',
    fields: [
      { name: 'sponsorName', label: 'Sponsor Full Name', type: 'text', required: true, mapToClientField: 'user.name' },
      { name: 'sponsorAddress', label: 'Sponsor Address', type: 'textarea', required: true },
      { name: 'sponsorSSN', label: 'Sponsor SSN', type: 'text', required: true },
      { name: 'householdSize', label: 'Household Size', type: 'text', required: true },
      { name: 'annualIncome', label: 'Annual Income', type: 'text', required: true },
      { name: 'assets', label: 'Assets (if using to supplement income)', type: 'textarea', required: false },
      { name: 'taxFiling', label: 'Did you file taxes for the last 3 years?', type: 'select', required: true, options: ['Yes', 'No'] },
      { name: 'intendToSponsor', label: 'I intend to sponsor the following immigrants:', type: 'textarea', required: true },
    ],
  },
  {
    id: 'n-400',
    name: 'Application for Naturalization',
    description: 'Use this form to apply for U.S. citizenship through naturalization.',
    formNumber: 'N-400',
    category: 'Citizenship',
    estimatedTime: '8-12 months',
    filingFee: '$640 + $85 biometrics',
    fields: [
      { name: 'applicantName', label: 'Current Legal Name', type: 'text', required: true, mapToClientField: 'fullName' },
      { name: 'aNumber', label: 'A-Number', type: 'text', required: true },
      { name: 'dob', label: 'Date of Birth', type: 'date', required: true, mapToClientField: 'dateOfBirth' },
      { name: 'countryOfBirth', label: 'Country of Birth', type: 'text', required: true, mapToClientField: 'countryOfBirth' },
      { name: 'nationality', label: 'Nationality', type: 'text', required: true },
      { name: 'lprDate', label: 'Date Became Permanent Resident', type: 'date', required: true },
      { name: 'lprBasis', label: 'Basis for Permanent Residence', type: 'text', required: true },
      { name: 'maritalStatus', label: 'Marital Status', type: 'select', required: true, options: ['Single', 'Married', 'Divorced', 'Widowed', 'Separated'] },
      { name: 'spouseName', label: 'Spouse Name (if applicable)', type: 'text', required: false },
      { name: 'tripsAbroad', label: 'Number of trips abroad 24+ hours in last 5 years', type: 'text', required: true },
      { name: 'criminalHistory', label: 'Any criminal history?', type: 'select', required: true, options: ['Yes', 'No'] },
      { name: 'selectiveService', label: 'Registered for Selective Service?', type: 'select', required: false, options: ['Yes', 'No', 'N/A - Female'] },
    ],
  },
];

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function USCISForms() {
  const { token } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [selectedForm, setSelectedForm] = useState<FormTemplate | null>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [savedForms, setSavedForms] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'templates' | 'saved'>('templates');

  useEffect(() => {
    fetchClients();
    fetchSavedForms();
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

  const fetchSavedForms = async () => {
    // In a real implementation, this would fetch from the API
    // For now, we'll use local storage
    const saved = localStorage.getItem('savedForms');
    if (saved) {
      setSavedForms(JSON.parse(saved));
    }
  };

  const handleClientSelect = (clientId: string) => {
    const client = clients.find((c) => c.id === clientId);
    setSelectedClient(client || null);
    
    if (client) {
      // Auto-fill form data from client info
      const autoFill: Record<string, any> = {};
      formTemplates.forEach((template) => {
        template.fields.forEach((field) => {
          if (field.mapToClientField) {
            if (field.mapToClientField === 'fullName') {
              autoFill[field.name] = `${client.firstName} ${client.lastName}`;
            } else if (field.mapToClientField === 'dateOfBirth') {
              autoFill[field.name] = client.dateOfBirth 
                ? new Date(client.dateOfBirth).toISOString().split('T')[0]
                : '';
            } else if (field.mapToClientField === 'countryOfBirth') {
              autoFill[field.name] = client.countryOfBirth || '';
            } else if (field.mapToClientField === 'currentStatus') {
              autoFill[field.name] = client.currentStatus || '';
            } else if (field.mapToClientField === 'priorityDate' && client.priorityDate) {
              autoFill[field.name] = new Date(client.priorityDate).toISOString().split('T')[0];
            }
          }
        });
      });
      setFormData(autoFill);
    }
  };

  const handleFormSelect = (formId: string) => {
    const form = formTemplates.find((f) => f.id === formId);
    setSelectedForm(form || null);
    
    // Re-apply auto-fill if client is selected
    if (selectedClient) {
      handleClientSelect(selectedClient.id);
    }
  };

  const handleFieldChange = (name: string, value: any) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    if (!selectedForm) return false;
    
    for (const field of selectedForm.fields) {
      if (field.required && !formData[field.name]) {
        alert(`Please fill in ${field.label}`);
        return false;
      }
    }
    return true;
  };

  const saveForm = () => {
    if (!validateForm() || !selectedForm || !selectedClient) return;

    const savedForm = {
      id: Date.now().toString(),
      formId: selectedForm.id,
      formName: selectedForm.name,
      formNumber: selectedForm.formNumber,
      clientId: selectedClient.id,
      clientName: `${selectedClient.firstName} ${selectedClient.lastName}`,
      data: formData,
      createdAt: new Date().toISOString(),
      status: 'Draft',
    };

    const updated = [...savedForms, savedForm];
    localStorage.setItem('savedForms', JSON.stringify(updated));
    setSavedForms(updated);
    alert('Form saved successfully!');
  };

  const exportToPDF = () => {
    if (!validateForm()) return;
    
    // In a real implementation, this would generate a PDF
    // For now, we'll just log the form data
    console.log('Exporting form:', {
      form: selectedForm,
      client: selectedClient,
      data: formData,
    });
    alert('PDF export functionality would be implemented here with a library like jsPDF or pdf-lib.');
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      'Family Based': 'bg-pink-100 text-pink-800',
      'Adjustment of Status': 'bg-blue-100 text-blue-800',
      'Work Authorization': 'bg-green-100 text-green-800',
      'Financial Support': 'bg-yellow-100 text-yellow-800',
      'Citizenship': 'bg-purple-100 text-purple-800',
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="max-w-6xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">📋 USCIS Form Templates</h2>

      {/* Tabs */}
      <div className="flex space-x-4 mb-6">
        <button
          onClick={() => setActiveTab('templates')}
          className={`px-4 py-2 rounded-lg font-medium ${
            activeTab === 'templates'
              ? 'bg-primary-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Form Templates
        </button>
        <button
          onClick={() => setActiveTab('saved')}
          className={`px-4 py-2 rounded-lg font-medium ${
            activeTab === 'saved'
              ? 'bg-primary-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Saved Forms ({savedForms.length})
        </button>
      </div>

      {activeTab === 'templates' ? (
        <>
          {/* Client Selection */}
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Client (for auto-fill)
            </label>
            <select
              value={selectedClient?.id || ''}
              onChange={(e) => handleClientSelect(e.target.value)}
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-2 border"
            >
              <option value="">-- Select a client --</option>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.firstName} {client.lastName} - {client.caseType}
                </option>
              ))}
            </select>
          </div>

          {/* Form Selection */}
          {!selectedForm ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {formTemplates.map((form) => (
                <div
                  key={form.id}
                  className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => handleFormSelect(form.id)}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-semibold">{form.name}</h3>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getCategoryColor(form.category)}`}>
                      {form.formNumber}
                    </span>
                  </div>
                  
                  <p className="text-gray-600 text-sm mb-4">{form.description}</p>
                  
                  <div className="flex justify-between text-sm text-gray-500">
                    <span>⏱️ {form.estimatedTime}</span>
                    <span>💰 {form.filingFee}</span>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t">
                    <span className="text-primary-600 font-medium">Click to fill form →</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow">
              {/* Form Header */}
              <div className="p-6 border-b">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="px-2 py-1 bg-primary-100 text-primary-800 rounded text-sm font-medium">
                        {selectedForm.formNumber}
                      </span>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getCategoryColor(selectedForm.category)}`}>
                        {selectedForm.category}
                      </span>
                    </div>
                    <h3 className="text-xl font-semibold">{selectedForm.name}</h3>
                    <p className="text-gray-600 mt-1">{selectedForm.description}</p>
                  </div>
                  
                  <button
                    onClick={() => setSelectedForm(null)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                </div>
                
                <div className="flex space-x-4 mt-4 text-sm text-gray-500">
                  <span>⏱️ Processing Time: {selectedForm.estimatedTime}</span>
                  <span>💰 Filing Fee: {selectedForm.filingFee}</span>
                </div>
              </div>

              {/* Form Fields */}
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {selectedForm.fields.map((field) => (
                    <div key={field.name} className={field.type === 'textarea' ? 'md:col-span-2' : ''}>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {field.label}
                        {field.required && <span className="text-red-500">*</span>}
                      </label>
                      
                      {field.type === 'select' ? (
                        <select
                          value={formData[field.name] || ''}
                          onChange={(e) => handleFieldChange(field.name, e.target.value)}
                          className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-2 border"
                        >
                          <option value="">-- Select --</option>
                          {field.options?.map((opt) => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      ) : field.type === 'textarea' ? (
                        <textarea
                          value={formData[field.name] || ''}
                          onChange={(e) => handleFieldChange(field.name, e.target.value)}
                          rows={3}
                          className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-2 border"
                        />
                      ) : (
                        <input
                          type={field.type}
                          value={formData[field.name] || ''}
                          onChange={(e) => handleFieldChange(field.name, e.target.value)}
                          className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-2 border"
                        />
                      )}
                    </div>
                  ))}
                </div>

                {/* Actions */}
                <div className="flex justify-end space-x-4 mt-8 pt-6 border-t">
                  <button
                    onClick={() => setSelectedForm(null)}
                    className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={saveForm}
                    className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                  >
                    💾 Save Form
                  </button>
                  <button
                    onClick={exportToPDF}
                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    📄 Export PDF
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <h3 className="text-lg font-semibold p-6 border-b">Saved Forms</h3>
          
          {savedForms.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              No saved forms yet. Create a form from the templates tab.
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Form</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Client</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {savedForms.map((form) => (
                  <tr key={form.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="font-medium">{form.formName}</div>
                      <div className="text-sm text-gray-500">{form.formNumber}</div>
                    </td>
                    <td className="px-6 py-4 text-sm">{form.clientName}</td>
                    <td className="px-6 py-4 text-sm">
                      {new Date(form.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        {form.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => {
                            // Load form for editing
                            const template = formTemplates.find((t) => t.id === form.formId);
                            if (template) {
                              setSelectedForm(template);
                              setFormData(form.data);
                              const client = clients.find((c) => c.id === form.clientId);
                              setSelectedClient(client || null);
                              setActiveTab('templates');
                            }
                          }}
                          className="text-primary-600 hover:text-primary-900 text-sm"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => exportToPDF()}
                          className="text-green-600 hover:text-green-900 text-sm"
                        >
                          Export
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
