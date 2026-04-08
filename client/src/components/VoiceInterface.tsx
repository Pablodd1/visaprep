import { useState, useRef } from 'react'

export default function VoiceInterface() {
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [response, setResponse] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  
  const recognitionRef = useRef<any>(null)

  const startListening = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Speech recognition is not supported in this browser. Please use Chrome.')
      return
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    const recognition = new SpeechRecognition()
    
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US'
    
    recognition.onresult = (event: any) => {
      let finalTranscript = ''
      
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript
        }
      }
      
      if (finalTranscript) {
        setTranscript(prev => prev + ' ' + finalTranscript)
      }
    }
    
    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error)
      setIsListening(false)
    }
    
    recognition.onend = () => {
      setIsListening(false)
    }
    
    recognition.start()
    recognitionRef.current = recognition
    setIsListening(true)
  }

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }
    setIsListening(false)
  }

  const askAI = async () => {
    if (!transcript.trim()) return
    
    setIsProcessing(true)
    
    try {
      const res = await fetch('/api/immigration/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: transcript })
      })
      
      const data = await res.json()
      
      if (data.success) {
        setResponse(data.answer)
        speakResponse(data.answer)
      }
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setIsProcessing(false)
    }
  }

  const speakResponse = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.rate = 0.9
      utterance.pitch = 1
      window.speechSynthesis.speak(utterance)
    }
  }

  const clearTranscript = () => {
    setTranscript('')
    setResponse('')
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold mb-4">🎤 Voice Practice</h2>
        
        <p className="text-gray-600 mb-6">
          Ask immigration questions using your voice. Practice speaking clearly and confidently.
        </p>

        {/* Voice Controls */}
        <div className="flex justify-center space-x-4 mb-6">
          {!isListening ? (
            <button
              onClick={startListening}
              className="px-6 py-3 bg-primary-600 text-white rounded-full hover:bg-primary-700 flex items-center space-x-2"
            >
              <span className="text-xl">🎤</span>
              <span>Start Speaking</span>
            </button>
          ) : (
            <button
              onClick={stopListening}
              className="px-6 py-3 bg-red-600 text-white rounded-full hover:bg-red-700 flex items-center space-x-2"
            >
              <span className="animate-pulse">⏹️</span>
              <span>Stop Listening</span>
            </button>
          )}
          
          {transcript && (
            <button
              onClick={clearTranscript}
              className="px-4 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
            >
              Clear
            </button>
          )}
        </div>

        {/* Transcript Display */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Your Question</label>
          <textarea
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            className="w-full h-24 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            placeholder={isListening ? "Listening..." : "Press Start Speaking and ask your question..."}
          />
        </div>

        {/* Ask Button */}
        {transcript.trim() && (
          <div className="flex justify-center mb-6">
            <button
              onClick={askAI}
              disabled={isProcessing}
              className="px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center space-x-2"
            >
              {isProcessing ? (
                <>
                  <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <span>🤖</span>
                  <span>Ask AI Assistant</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* AI Response */}
        {response && (
          <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
            <h3 className="font-semibold text-blue-900 mb-2">🤖 AI Response</h3>
            <p className="text-blue-800 whitespace-pre-wrap">{response}</p>
            
            <div className="mt-4 pt-4 border-t border-blue-200">
              <p className="text-xs text-blue-600 italic">
                ⚠️ Disclaimer: This is general information only. Consult with a licensed immigration attorney for legal advice.
              </p>
            </div>
          </div>
        )}

        {/* Tips */}
        <div className="mt-8 bg-yellow-50 rounded-lg p-4">
          <h4 className="font-semibold text-yellow-800 mb-2">💡 Speaking Tips</h4>
          <ul className="text-sm text-yellow-700 space-y-1">
            <li>• Speak slowly and clearly</li>
            <li>• Pause between sentences</li>
            <li>• Use simple, direct language</li>
            <li>• Practice in a quiet environment</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
