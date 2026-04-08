import { useState } from 'react'

export default function ClientIntake() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    caseType: 'family',
    notes: ''
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [activeField, setActiveField] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    
    try {
      const response = await fetch('/api/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      
      if (response.ok) {
        setSuccess(true)
        setFormData({
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          caseType: 'family',
          notes: ''
        })
        
        setTimeout(() => setSuccess(false), 3000)
      }
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const startVoiceInput = (fieldName: string) => {
    setActiveField(fieldName)
    setIsListening(true)
    
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    const recognition = new SpeechRecognition()
    
    recognition.lang = 'en-US'
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript
      setFormData(prev => ({
        ...prev,
        [fieldName]: transcript
      }))
    }
    
    recognition.onend = () => {
      setIsListening(false)
      setActiveField('')
    }
    
    recognition.start()
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold mb-4">📝 New Client Intake</h2>
        
        <p className="text-gray-600 mb-6">
          Add a new immigration client. Use voice input 🎤 or type directly.
        </p>

        {success && (
          <div className="mb-6 p-4 bg-green-100 text-green-800 rounded-lg">
            ✅ Client added successfully!
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Name Fields */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                First Name
              </label>
              <div className="flex">
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                  className="flex-1 p-2 border border-gray-300 rounded-l-lg focus:ring-2 focus:ring-primary-500"
                  placeholder="First name"
                />
                <button
                  type="button"
                  onClick={() => startVoiceInput('firstName')}
                  className={`px-3 border border-l-0 rounded-r-lg ${
                    isListening && activeField === 'firstName' 
                      ? 'bg-red-100 text-red-600' 
                      : 'bg-gray-100 hover:bg-gray-200'
                  }`}
                >
                  🎤
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Last Name
              </label>
              <div className="flex">
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                  className="flex-1 p-2 border border-gray-300 rounded-l-lg focus:ring-2 focus:ring-primary-500"
                  placeholder="Last name"
                />
                <button
                  type="button"
                  onClick={() => startVoiceInput('lastName')}
                  className={`px-3 border border-l-0 rounded-r-lg ${
                    isListening && activeField === 'lastName' 
                      ? 'bg-red-100 text-red-600' 
                      : 'bg-gray-100 hover:bg-gray-200'
                  }`}
                >
                  🎤
                </button>
              </div>
            </div>
          </div>

          {/* Contact Info */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              placeholder="client@email.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
            <div className="flex">
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                className="flex-1 p-2 border border-gray-300 rounded-l-lg focus:ring-2 focus:ring-primary-500"
                placeholder="+1 (305) 555-0100"
              />
              <button
                type="button"
                onClick={() => startVoiceInput('phone')}
                className={`px-3 border border-l-0 rounded-r-lg ${
                  isListening && activeField === 'phone' 
                    ? 'bg-red-100 text-red-600' 
                    : 'bg-gray-100 hover:bg-gray-200'
                }`}
              >
                🎤
              </button>
            </div>
          </div>

          {/* Case Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Case Type</label>
            <select
              name="caseType"
              value={formData.caseType}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            >
              <option value="family">Family-Based Immigration</option>
              <option value="employment">Employment-Based Visa</option>
              <option value="asylum">Asylum / Refugee</option>
              <option value="naturalization">Naturalization (Citizenship)</option>
              <option value="deportation">Deportation Defense</option>
              <option value="other">Other</option>
            </select>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <div className="flex">
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows={4}
                className="flex-1 p-2 border border-gray-300 rounded-l-lg focus:ring-2 focus:ring-primary-500"
                placeholder="Case details, initial consultation notes..."
              />
              <button
                type="button"
                onClick={() => startVoiceInput('notes')}
                className={`px-3 border border-l-0 rounded-r-lg ${
                  isListening && activeField === 'notes' 
                    ? 'bg-red-100 text-red-600' 
                    : 'bg-gray-100 hover:bg-gray-200'
                }`}
              >
                🎤
              </button>
            </div>
          </div>

          {/* Submit */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-8 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
            >
              {isSubmitting ? 'Adding Client...' : 'Add Client'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
