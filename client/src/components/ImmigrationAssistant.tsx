import { useState, useEffect } from 'react'

const topics = [
  'I-485 Adjustment of Status',
  'Naturalization N-400',
  'Asylum I-589',
  'H-1B Visa',
  'Deportation Defense',
  'Family-Based Immigration',
  'Employment Authorization',
  'DACA'
]

const sampleQuestions: Record<string, string[]> = {
  'I-485 Adjustment of Status': [
    'What documents do I need for I-485?',
    'How long does the adjustment of status take?',
    'Can I work while my I-485 is pending?',
    'What happens at the green card interview?'
  ],
  'Naturalization N-400': [
    'What are the requirements for citizenship?',
    'How do I prepare for the civics test?',
    'Can I apply for naturalization if I have a criminal record?',
    'What should I bring to the naturalization interview?'
  ],
  'Asylum I-589': [
    'What is the deadline for filing asylum?',
    'Can I work while my asylum case is pending?',
    'What happens if my asylum is denied?',
    'Can I include my family in my asylum application?'
  ],
  'H-1B Visa': [
    'What is the H-1B cap?',
    'How does the H-1B lottery work?',
    'Can I transfer my H-1B to a new employer?',
    'How long can I stay on H-1B?'
  ]
}

export default function ImmigrationAssistant() {
  const [selectedTopic, setSelectedTopic] = useState(topics[0])
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [practiceQuestions, setPracticeQuestions] = useState<string[]>([])
  const [chatHistory, setChatHistory] = useState<Array<{q: string, a: string}>>([])

  useEffect(() => {
    setPracticeQuestions(sampleQuestions[selectedTopic] || [])
  }, [selectedTopic])

  const askQuestion = async (q: string) => {
    setQuestion(q)
    setIsLoading(true)
    
    try {
      const response = await fetch('/api/immigration/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, caseType: selectedTopic })
      })
      
      const data = await response.json()
      
      if (data.success) {
        setAnswer(data.answer)
        setChatHistory(prev => [...prev, { q, a: data.answer }])
      }
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (question.trim()) {
      askQuestion(question)
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold mb-4">📚 Immigration Law Assistant</h2>
        
        <p className="text-gray-600 mb-6">
          Ask questions about immigration law, procedures, and your case. Get instant answers powered by AI.
        </p>

        {/* Topic Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Select Topic</label>
          <div className="flex flex-wrap gap-2">
            {topics.map(topic => (
              <button
                key={topic}
                onClick={() => setSelectedTopic(topic)}
                className={`px-3 py-1.5 rounded-full text-sm ${
                  selectedTopic === topic
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {topic}
              </button>
            ))}
          </div>
        </div>

        {/* Sample Questions */}
        <div className="mb-6">
          <h3 className="text-sm font-medium text-gray-700 mb-2">Sample Questions</h3>
          <div className="space-y-2">
            {(sampleQuestions[selectedTopic] || []).map((q, idx) => (
              <button
                key={idx}
                onClick={() => askQuestion(q)}
                className="block w-full text-left px-4 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg text-sm text-gray-700"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Question Input */}
        <form onSubmit={handleSubmit} className="mb-6">
          <div className="flex space-x-2">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Type your immigration question..."
              className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
            <button
              type="submit"
              disabled={isLoading || !question.trim()}
              className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
            >
              {isLoading ? '...' : 'Ask'}
            </button>
          </div>
        </form>

        {/* Answer Display */}
        {answer && (
          <div className="bg-blue-50 rounded-lg p-6 mb-6 border border-blue-200">
            <h3 className="font-semibold text-blue-900 mb-2">🤖 Answer</h3>
            <p className="text-blue-800 whitespace-pre-wrap">{answer}</p>
            
            <div className="mt-4 pt-4 border-t border-blue-200 flex justify-between items-center">
              <p className="text-xs text-blue-600 italic">
                ⚠️ This is general information. Consult an attorney for legal advice.
              </p>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(answer)
                }}
                className="text-xs text-primary-600 hover:underline"
              >
                Copy
              </button>
            </div>
          </div>
        )}

        {/* Chat History */}
        {chatHistory.length > 0 && (
          <div className="border-t pt-6">
            <h3 className="text-sm font-medium text-gray-700 mb-4">Conversation History</h3>
            <div className="space-y-4">
              {chatHistory.map((item, idx) => (
                <div key={idx} className="bg-gray-50 rounded-lg p-4">
                  <p className="font-medium text-gray-800 mb-2">Q: {item.q}</p>
                  <p className="text-gray-600 text-sm">A: {item.a.substring(0, 200)}...</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Resources */}
        <div className="mt-8 grid grid-cols-2 gap-4">
          <a 
            href="https://www.uscis.gov/forms" 
            target="_blank" 
            rel="noopener noreferrer"
            className="p-4 bg-green-50 rounded-lg hover:bg-green-100"
          >
            <h4 className="font-medium text-green-800">📄 USCIS Forms</h4>
            <p className="text-sm text-green-600">Official forms and filing guides</p>
          </a>
          
          <a 
            href="https://www.uscis.gov/policy-manual" 
            target="_blank" 
            rel="noopener noreferrer"
            className="p-4 bg-purple-50 rounded-lg hover:bg-purple-100"
          >
            <h4 className="font-medium text-purple-800">📖 Policy Manual</h4>
            <p className="text-sm text-purple-600">Official immigration policy</p>
          </a>
        </div>
      </div>
    </div>
  )
}
