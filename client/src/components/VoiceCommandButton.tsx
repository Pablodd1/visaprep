import { useState, useRef, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  parseVoiceCommand,
  executeCommand,
  speakText,
  createSpeechRecognition,
  isSpeechRecognitionSupported,
  getAvailableCommands,
} from '../utils/voiceCommands';

interface VoiceCommandButtonProps {
  onOpenChat?: () => void;
  onOpenBooking?: () => void;
  onOpenWhatsApp?: () => void;
}

export default function VoiceCommandButton({
  onOpenChat,
  onOpenBooking,
  onOpenWhatsApp,
}: VoiceCommandButtonProps) {
  const [isListening, setIsListening] = useState(false);
  const [lastCommand, setLastCommand] = useState<{ text: string; response: string } | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    setIsSupported(isSpeechRecognitionSupported());
  }, []);

  const handleVoiceResult = useCallback(
    (transcript: string) => {
      const { command, response } = parseVoiceCommand(transcript);

      setLastCommand({ text: transcript, response });

      if (command) {
        // Provide voice feedback
        speakText(response);

        // Execute the command
        executeCommand(command, navigate, {
          onOpenModal: (target) => {
            switch (target) {
              case 'chat':
                onOpenChat?.();
                break;
              case 'calendarBooking':
                onOpenBooking?.();
                break;
              case 'whatsapp':
                onOpenWhatsApp?.();
                break;
            }
          },
          onShowHelp: () => setShowHelp(true),
        });
      } else {
        speakText(response);
      }
    },
    [navigate, onOpenChat, onOpenBooking, onOpenWhatsApp]
  );

  const startListening = useCallback(() => {
    if (!isSpeechRecognitionSupported()) {
      alert('Voice commands are not supported in your browser. Please use Chrome or Edge.');
      return;
    }

    const recognition = createSpeechRecognition({
      continuous: false,
      interimResults: false,
      lang: 'en-US',
    });

    if (!recognition) {
      alert('Could not start voice recognition. Please try again.');
      return;
    }

    recognitionRef.current = recognition;
    setIsListening(true);
    setLastCommand(null);

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = event.results[0][0].transcript;
      handleVoiceResult(transcript);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);

      if (event.error === 'no-speech') {
        setLastCommand({
          text: '',
          response: "I didn't hear anything. Please try again.",
        });
      } else if (event.error === 'not-allowed') {
        setLastCommand({
          text: '',
          response: 'Please allow microphone access to use voice commands.',
        });
      }
    };

    recognition.start();

    // Auto-stop after 10 seconds
    setTimeout(() => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    }, 10000);
  }, [handleVoiceResult]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  const availableCommands = getAvailableCommands();

  if (!isSupported) {
    return null;
  }

  return (
    <>
      {/* Voice Command Button - Fixed top-right */}
      <div className="fixed top-24 right-6 z-40 flex flex-col items-end">
        <button
          onClick={toggleListening}
          className={`p-3 rounded-full shadow-lg transition-all duration-300 hover:scale-110 ${
            isListening
              ? 'bg-red-500 text-white animate-pulse ring-4 ring-red-200'
              : 'bg-indigo-600 text-white hover:bg-indigo-700'
          }`}
          title={isListening ? 'Stop listening' : 'Voice commands'}
        >
          {isListening ? (
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
              <rect x="6" y="6" width="8" height="8" rx="1" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
              />
            </svg>
          )}
        </button>

        {/* Status Indicator */}
        <div
          className={`mt-2 px-3 py-1 rounded-full text-xs font-medium transition-all ${
            isListening
              ? 'bg-red-100 text-red-800'
              : lastCommand
              ? 'bg-green-100 text-green-800'
              : 'bg-gray-100 text-gray-600'
          }`}
        >
          {isListening ? '🎤 Listening...' : lastCommand ? '✓ Command received' : 'Voice commands'}
        </div>

        {/* Last Command Display */}
        {lastCommand && (
          <div className="mt-2 max-w-xs bg-white rounded-lg shadow-lg p-3 text-sm animate-fadeIn"
          >
            <p className="text-gray-600">
              <span className="font-medium">You said:</span> "{lastCommand.text}"
            </p>
            <p className="text-indigo-600 mt-1">{lastCommand.response}</p>
          </div>
        )}

        {/* Help Button */}
        <button
          onClick={() => setShowHelp(true)}
          className="mt-2 text-xs text-gray-500 hover:text-gray-700 underline"
        >
          Show commands
        </button>
      </div>

      {/* Help Modal */}
      {showHelp && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
            <div className="p-6 border-b flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold">🎤 Voice Commands</h2>
                <p className="text-gray-500 text-sm">Say any of these commands</p>
              </div>
              <button
                onClick={() => setShowHelp(false)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-6">
              {availableCommands.map((category) => (
                <div key={category.category}>
                  <h3 className="font-semibold text-indigo-600 mb-3">{category.category}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {category.commands.map((cmd) => (
                      <div
                        key={cmd.phrase}
                        className="p-3 bg-gray-50 rounded-lg hover:bg-indigo-50 transition-colors cursor-pointer"
                        onClick={() => {
                          handleVoiceResult(cmd.phrase);
                          setShowHelp(false);
                        }}
                      >
                        <p className="font-medium text-sm">"{cmd.phrase}"</p>
                        <p className="text-xs text-gray-500">{cmd.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 bg-gray-50 border-t">
              <p className="text-sm text-gray-600 text-center">
                💡 Click any command to try it, or click the microphone button and speak
              </p>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </>
  );
}
