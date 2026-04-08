import { useState } from 'react';

interface WhatsAppButtonProps {
  phoneNumber?: string;
  message?: string;
}

// Default to a placeholder - should be configured via environment variable
const DEFAULT_WHATSAPP_NUMBER = '13055551234'; // Format: country code + number without +
const DEFAULT_MESSAGE = "Hi! I found your DealFlow app and I'd like to learn more about your immigration services.";

export default function WhatsAppButton({
  phoneNumber = import.meta.env.VITE_WHATSAPP_NUMBER || DEFAULT_WHATSAPP_NUMBER,
  message = DEFAULT_MESSAGE,
}: WhatsAppButtonProps) {
  const [showTooltip, setShowTooltip] = useState(false);
  const [showQR, setShowQR] = useState(false);

  // Format phone number (remove any non-numeric characters)
  const formattedNumber = phoneNumber.replace(/\D/g, '');
  
  // Create WhatsApp URL
  const whatsappUrl = `https://wa.me/${formattedNumber}?text=${encodeURIComponent(message)}`;
  
  // Alternative WhatsApp Web URL for desktop
  const whatsappWebUrl = `https://web.whatsapp.com/send?phone=${formattedNumber}&text=${encodeURIComponent(message)}`;

  const handleClick = () => {
    // Detect if mobile
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    
    // Open appropriate URL
    const url = isMobile ? whatsappUrl : whatsappWebUrl;
    window.open(url, '_blank');
    
    // Hide tooltip
    setShowTooltip(false);
  };

  return (
    <>
      {/* WhatsApp Floating Button */}
      <div className="fixed bottom-6 left-6 z-50">
        {/* Tooltip */}
        {showTooltip && (
          <div className="absolute bottom-full left-0 mb-3 w-64 animate-fadeIn">
            <div className="bg-white rounded-lg shadow-xl p-4 relative"
            >
              {/* Arrow */}
              <div className="absolute -bottom-2 left-6 w-4 h-4 bg-white transform rotate-45"
              ></div>
              
              <div className="relative"
              >
                <div className="flex items-start space-x-3"
                >
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0"
                  >
                    <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 24 24"
                    >
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                    </svg>
                  </div>
                  <div className="flex-1"
                  >
                    <h4 className="font-semibold text-gray-800">Chat on WhatsApp</h4>
                    <p className="text-sm text-gray-600 mt-1">
                      Quick responses during business hours! <br/>
                      <span className="text-xs">Typically replies in 10-30 min</span>
                    </p>
                    <button
                      onClick={handleClick}
                      className="mt-2 w-full py-2 bg-green-500 text-white text-sm font-medium rounded-lg hover:bg-green-600 transition-colors"
                    
                    >
                      Start Chat
                    </button>
                    <button
                      onClick={() => setShowQR(true)}
                      className="mt-2 w-full py-2 text-green-600 text-sm hover:underline"
                    
                    >
                      Show QR Code
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Button */}
        <button
          onClick={() => {
            if (!showTooltip) {
              setShowTooltip(true);
              // Auto-hide after 10 seconds
              setTimeout(() => setShowTooltip(false), 10000);
            } else {
              handleClick();
            }
          }}
          onMouseEnter={() => setShowTooltip(true)}
          className="group p-4 bg-green-500 rounded-full shadow-lg hover:bg-green-600 transition-all duration-300 hover:scale-110"
          aria-label="Chat on WhatsApp"
        >
          <svg 
            className="w-7 h-7 text-white" 
            fill="currentColor" 
            viewBox="0 0 24 24"
          >
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>

          {/* Pulse animation */}
          <span className="absolute inset-0 rounded-full bg-green-500 animate-ping opacity-20"></span>
        </button>

        {/* Label */}
        <div className="mt-2 text-center">
          <span className="text-xs font-medium text-green-700 bg-green-100 px-2 py-1 rounded-full">
            WhatsApp
          </span>
        </div>
      </div>

      {/* QR Code Modal */}
      {showQR && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
          onClick={() => setShowQR(false)}
        >
          <div 
            className="bg-white rounded-2xl p-6 max-w-sm w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center"
            >
              <h3 className="text-lg font-bold mb-2">Scan to Chat</h3>
              <p className="text-sm text-gray-600 mb-4">
                Open WhatsApp on your phone and scan this code
              </p>
              
              {/* QR Code placeholder - in production, generate actual QR */}
              <div className="bg-gray-100 rounded-lg p-8 mb-4 flex items-center justify-center"
              >
                <div className="text-center"
                >
                  <svg className="w-32 h-32 mx-auto text-gray-400" fill="currentColor" viewBox="0 0 24 24"
                  >
                    <path d="M3 3h6v6H3V3zm2 2v2h2V5H5zm8-2h6v6h-6V3zm2 2v2h2V5h-2zM3 15h6v6H3v-6zm2 2v2h2v-2H5zm13-2h3v2h-3v-2zm-2-2h2v2h-2v-2zm2 4h2v2h-2v-2zm2 2h2v2h-2v-2zM11 3h2v2h-2V3zm-2 2h2v2H9V5zm2 4h2v2h-2V9zm-2 2h2v2H9v-2zm2 4h2v2h-2v-2zm-2 2h2v2H9v-2zm2 4h2v2h-2v-2z"/>
                  </svg>
                  <p className="text-xs text-gray-500 mt-2">WhatsApp QR Code</p>
                </div>
              </div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full py-3 bg-green-500 text-white font-medium rounded-lg hover:bg-green-600 transition-colors"
              
              >
                Open WhatsApp
              </a>
              
              <button
                onClick={() => setShowQR(false)}
                className="mt-3 text-gray-500 hover:text-gray-700 text-sm"
              
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </>
  );
}
