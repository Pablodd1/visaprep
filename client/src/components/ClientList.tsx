import { useState, useEffect } from 'react'

interface Client {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  caseType: string
  caseStatus: string
  notes?: string
  createdAt: string
}

export default function ClientList() {
  const [clients, setClients] = useState<Client[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [filter, setFilter] = useState('')

  useEffect(() => {
    fetchClients()
  }, [])

  const fetchClients = async () => {
    try {
      const response = await fetch('/api/clients')
      const data = await response.json()
      
      if (data.success) {
        setClients(data.clients)
      }
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const deleteClient = async (id: string) => {
    if (!confirm('Are you sure you want to delete this client?')) return
    
    try {
      const response = await fetch(`/api/clients/${id}`, { method: 'DELETE' })
      
      if (response.ok) {
        setClients(clients.filter(c => c.id !== id))
      }
    } catch (error) {
      console.error('Error:', error)
    }
  }

  const getCaseTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      family: 'bg-pink-100 text-pink-800',
      employment: 'bg-blue-100 text-blue-800',
      asylum: 'bg-yellow-100 text-yellow-800',
      naturalization: 'bg-green-100 text-green-800',
      deportation: 'bg-red-100 text-red-800',
      other: 'bg-gray-100 text-gray-800'
    }
    return colors[type] || colors.other
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800',
      active: 'bg-green-100 text-green-800',
      closed: 'bg-gray-100 text-gray-800'
    }
    return colors[status] || 'bg-gray-100 text-gray-800'
  }

  const filteredClients = clients.filter(client => 
    `${client.firstName} ${client.lastName}`.toLowerCase().includes(filter.toLowerCase()) ||
    client.email.toLowerCase().includes(filter.toLowerCase()) ||
    client.caseType.toLowerCase().includes(filter.toLowerCase())
  )

  if (isLoading) {
    return <div className="text-center py-12">Loading clients...</div>
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold">👥 Clients</h2>
            <p className="text-gray-600">Manage your immigration clients</p>
          </div>
          
          <a 
            href="/intake" 
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            + New Client
          </a>
        </div>

        {/* Filter */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="Search clients..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-full md:w-96 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="bg-gray-50 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-primary-600">{clients.length}</p>
            <p className="text-sm text-gray-500">Total Clients</p>
          </div>
          
          <div className="bg-gray-50 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-green-600">
              {clients.filter(c => c.caseStatus === 'active').length}
            </p>
            <p className="text-sm text-gray-500">Active Cases</p>
          </div>
          
          <div className="bg-gray-50 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-yellow-600">
              {clients.filter(c => c.caseStatus === 'pending').length}
            </p>
            <p className="text-sm text-gray-500">Pending</p>
          </div>
          
          <div className="bg-gray-50 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-blue-600">
              {clients.filter(c => c.caseType === 'family').length}
            </p>
            <p className="text-sm text-gray-500">Family Cases</p>
          </div>
        </div>

        {/* Client Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Client</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contact</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Case Type</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Added</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            
            <tbody className="divide-y divide-gray-200">
              {filteredClients.map(client => (
                <tr key={client.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="font-medium">{client.firstName} {client.lastName}</div>
                    {client.notes && (
                      <p className="text-sm text-gray-500 truncate max-w-xs">{client.notes}</p>
                    )}
                  </td>
                  
                  <td className="px-4 py-3 text-sm">
                    <div>{client.email}</div>
                    <div className="text-gray-500">{client.phone}</div>
                  </td>
                  
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCaseTypeColor(client.caseType)}`}>
                      {client.caseType}
                    </span>
                  </td>
                  
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(client.caseStatus)}`}>
                      {client.caseStatus}
                    </span>
                  </td>
                  
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {new Date(client.createdAt).toLocaleDateString()}
                  </td>
                  
                  <td className="px-4 py-3">
                    <div className="flex space-x-2">
                      <a
                        href={`/video?client=${client.id}`}
                        className="text-primary-600 hover:text-primary-800 text-sm"
                      >
                        Practice
                      </a>
                      <button
                        onClick={() => deleteClient(client.id)}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredClients.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            No clients found. <a href="/intake" className="text-primary-600">Add your first client</a>.
          </div>
        )}
      </div>
    </div>
  )
}
