import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getBotResponse,
  isBookingIntent,
  isHumanRequest,
  getQuickReplies,
  getWelcomeMessage,
} from '../utils/chatbotKnowledge';
import {
  parseVoiceCommand,
  executeCommand,
  speakText,
  createSpeechRecognition,
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
} from '../utils/voiceCommands';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  isVoice?: boolean;
}

interface VirtualAssistantProps {
  onBookConsultation?: () => void;
}

export default function VirtualAssistant({ onBookConsultation }: VirtualAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [useVoice, setUseVoice] = useState(false);
  const [quickReplies, setQuickReplies] = useState<string[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const navigate = useNavigate();

  // Initialize with welcome message
  useEffect(() => {
    if (messages.length === 0) {
      const welcomeMsg: Message = {
        id: 'welcome',
        text: getWelcomeMessage(),
        sender: 'bot',
        timestamp: new Date(),
      };
      setMessages([welcomeMsg]);
      setQuickReplies(['Services', 'Pricing', 'Book consultation', 'Speak to human']);
    }
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Update unread count when closed
  useEffect(() => {
    if (!isOpen) {
      const botMessages = messages.filter(m => m.sender === 'bot');
      setUnreadCount(botMessages.length);
    } else {
      setUnreadCount(0);
    }
  }, [isOpen, messages]);

  const addMessage = useCallback((text: string, sender: 'user' | 'bot', isVoice = false) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      text,
      sender,
      timestamp: new Date(),
      isVoice,
    };
    setMessages(prev => [...prev, newMessage]);
    return newMessage;
  }, []);

  const handleBotResponse = useCallback(async (userText: string) => {
    setIsTyping(true);

    // Simulate typing delay for natural feel
    await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));

    // Check for booking intent
    if (isBookingIntent(userText)) {
      setIsTyping(false);
      addMessage(
        "I'd be happy to help you book a consultation! Let me open the booking calendar for you. 📅",
        'bot'
      );
      setQuickReplies(['This week', 'Next week', 'Morning preferred', 'Evening preferred']);
      
      // Small delay before opening booking
      setTimeout(() => {
        onBookConsultation?.();
      }, 1500);
      return;
    }

    // Check for human request
    if (isHumanRequest(userText)) {
      setIsTyping(false);
      addMessage(
        "I understand you'd like to speak with a human. You can:\n\n📞 Call us at (305) 555-DEAL\n📱 WhatsApp: Click the green button bottom-left\n📧 Email: info@dealflow.law\n\nOr I can have someone call you back. Would you like that?",
        'bot'
      );
      setQuickReplies(['Call me back', 'WhatsApp', 'Email me', 'Keep chatting']);
      return;
    }

    // Get bot response from knowledge base
    const response = getBotResponse(userText);
    setIsTyping(false);
    const botMsg = addMessage(response, 'bot');

    // Speak response if voice mode is on
    if (useVoice && isSpeechSynthesisSupported()) {
      speakText(response.replace(/[<br><br>]/g, '. ').replace(/[<[^]>]/g, ''));
    }

    // Update quick replies based on context
    setQuickReplies(getQuickReplies(response));
  }, [addMessage, useVoice, onBookConsultation]);

  const handleSendMessage = useCallback(() => {
    if (!inputText.trim()) return;

    const userText = inputText.trim();
    addMessage(userText, 'user');
    setInputText('');

    handleBotResponse(userText);
  }, [inputText, addMessage, handleBotResponse]);

  const handleQuickReply = useCallback((reply: string) => {
    addMessage(reply, 'user');
    handleBotResponse(reply);
  }, [addMessage, handleBotResponse]);

  // Voice recording handlers
  const startVoiceRecording = useCallback(() => {
    if (!isSpeechRecognitionSupported()) {
      addMessage(
        "Sorry, voice recognition isn't supported in your browser. Please type your message instead!",
        'bot'
      );
      return;
    }

    const recognition = createSpeechRecognition({
      continuous: false,
      interimResults: true,
      lang: 'en-US',
    });

    if (!recognition) {
      addMessage("Couldn't start voice recognition. Please try typing instead.", 'bot');
      return;
    }

    recognitionRef.current = recognition;
    setIsRecording(true);

    let finalTranscript = '';

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interimTranscript = '';
      
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      setInputText(interimTranscript || finalTranscript);
    };

    recognition.onend = () => {
      setIsRecording(false);
      if (finalTranscript.trim()) {
        setInputText(finalTranscript);
        // Auto-send after a brief delay
        setTimeout(() => {
          const input = finalTranscript.trim();
          if (input) {
            addMessage(input, 'user', true);
            setInputText('');
            handleBotResponse(input);
          }
        }, 500);
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error('Speech recognition error:', event.error);
      setIsRecording(false);
      
      if (event.error === 'no-speech') {
        addMessage("I didn't hear anything. Please try again!", 'bot');
      } else if (event.error === 'not-allowed') {
        addMessage('Please allow microphone access to use voice features.', 'bot');
      } else {
        addMessage('Sorry, there was an error with voice recognition. Please type instead.', 'bot');
      }
    };

    recognition.start();
  }, [addMessage, handleBotResponse]);

  const stopVoiceRecording = useCallback(() => {
    recognitionRef.current?.stop();
    setIsRecording(false);
  }, []);

  const toggleVoiceMode = useCallback(() => {
    setUseVoice(prev => {
      const newValue = !prev;
      if (newValue) {
        addMessage('Voice mode enabled! I\'ll read my responses out loud. 🔊', 'bot');
      } else {
        addMessage('Voice mode disabled.', 'bot');
      }
      return newValue;
    });
  }, [addMessage]);

  const clearChat = useCallback(() => {
    setMessages([
      {
        id: 'welcome-reset',
        text: getWelcomeMessage(),
        sender: 'bot',
        timestamp: new Date(),
      },
    ]);
    setQuickReplies(['Services', 'Pricing', 'Book consultation', 'Speak to human']);
  }, []);

  return (
    <>
      {/* Floating Chat Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 right-6 z-50 p-4 rounded-full shadow-lg transition-all duration-300 hover:scale-110 ${
          isOpen ? 'bg-red-500 hover:bg-red-600' : 'bg-primary-600 hover:bg-primary-700'
        }`}
        aria-label={isOpen ? 'Close chat' : 'Open chat'}
      >
        {isOpen ? (
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <>
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
                {unreadCount}
              </span>
            )}
          </>
        )}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-50 w-96 max-w-[calc(100vw-3rem)] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-slideIn">
          {/* Header */}
          <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <span className="text-xl">🤖</span>
                </div>
                <div>
                  <h3 className="font-semibold">DealFlow Assistant</h3>
                  <p className="text-xs text-primary-100">{isTyping ? 'Typing...' : 'Online now'}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {/* Voice Toggle */}
                <button
                  onClick={toggleVoiceMode}
                  className={`p-2 rounded-lg transition-colors ${
                    useVoice ? 'bg-white/30' : 'hover:bg-white/20'
                  }`}
                  title={useVoice ? 'Voice mode on' : 'Voice mode off'}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                  </svg>
                </button>
                <button
                  onClick={clearChat}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                  title="Clear chat"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 h-96 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] p-3 rounded-2xl ${
                    message.sender === 'user'
                      ? 'bg-primary-600 text-white rounded-br-none'
                      : 'bg-white shadow-sm text-gray-800 rounded-bl-none'
                  }`}
                >
                  {message.isVoice && message.sender === 'user' && (
                    <span className="inline-flex items-center text-xs opacity-75 mb-1">
                      <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
                      </svg>
                      Voice
                    </span>
                  )}
                  <div 
                    className="text-sm leading-relaxed"
                    dangerouslySetInnerHTML={{ 
                      __html: message.text.replace(/\n/g, '<br/>') 
                    }}
                  />
                  <span className={`text-xs mt-1 block ${
                    message.sender === 'user' ? 'text-primary-200' : 'text-gray-400'
                  }`}>
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white shadow-sm p-3 rounded-2xl rounded-bl-none">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Replies */}
          {quickReplies.length > 0 && (
            <div className="px-4 py-2 bg-gray-50 border-t border-gray-100">
              <div className="flex flex-wrap gap-2">
                {quickReplies.map((reply) => (
                  <button
                    key={reply}
                    onClick={() => handleQuickReply(reply)}
                    className="px-3 py-1 text-xs bg-white border border-primary-200 text-primary-700 rounded-full hover:bg-primary-50 transition-colors"
                  >
                    {reply}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Area */}
          <div className="p-4 bg-white border-t border-gray-200">
            <div className="flex items-center space-x-2">
              {/* Voice Input Button */}
              <button
                onClick={isRecording ? stopVoiceRecording : startVoiceRecording}
                className={`p-3 rounded-full transition-all ${
                  isRecording
                    ? 'bg-red-500 text-white animate-pulse'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
                title={isRecording ? 'Stop recording' : 'Voice input'}
              >
                {isRecording ? (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <rect x="6" y="6" width="8" height="8" rx="1" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                  </svg>
                )}
              </button>

              {/* Text Input */}
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder={isRecording ? 'Listening...' : 'Type your message...'}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                disabled={isRecording}
              />

              {/* Send Button */}
              <button
                onClick={handleSendMessage}
                disabled={!inputText.trim() || isRecording}
                className="p-3 bg-primary-600 text-white rounded-full hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
            
            <div className="mt-2 text-center">
              <button
                onClick={() => onBookConsultation?.()}
                className="text-xs text-primary-600 hover:text-primary-800 font-medium"
              >
                📅 Book a Consultation
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(20px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .animate-slideIn {
          animation: slideIn 0.2s ease-out;
        }
      `}</style>
    </>
  );
}
