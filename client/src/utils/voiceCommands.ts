/**
 * Voice Command System for DealFlow
 * Handles speech recognition, command parsing, and action execution
 */

export type CommandAction = 
  | 'navigate'
  | 'openModal'
  | 'closeModal'
  | 'startRecording'
  | 'stopRecording'
  | 'sendMessage'
  | 'toggleTheme'
  | 'showHelp'
  | 'scrollUp'
  | 'scrollDown'
  | 'goBack'
  | 'refresh';

export interface VoiceCommand {
  action: CommandAction;
  target?: string;
  params?: Record<string, any>;
}

// Command patterns for matching
interface CommandPattern {
  patterns: string[];
  command: VoiceCommand;
  response: string;
}

// Define all voice command patterns
const commandPatterns: CommandPattern[] = [
  // Navigation commands
  {
    patterns: [
      'open client form',
      'new client',
      'add client',
      'client intake',
      'create client',
      'nuevo cliente',
    ],
    command: { action: 'navigate', target: '/intake' },
    response: 'Opening client intake form',
  },
  {
    patterns: [
      'show calendar',
      'open calendar',
      'view calendar',
      'my calendar',
      'appointments',
      'calendario',
    ],
    command: { action: 'navigate', target: '/calendar' },
    response: 'Opening calendar',
  },
  {
    patterns: [
      'start video recording',
      'open video',
      'practice interview',
      'record video',
      'video practice',
      'start recording',
    ],
    command: { action: 'navigate', target: '/' },
    response: 'Opening video practice',
  },
  {
    patterns: [
      'open i-130 form',
      'i-130 form',
      'petition form',
      'family petition',
      'form i-130',
    ],
    command: { action: 'navigate', target: '/forms', params: { form: 'i-130' } },
    response: 'Opening I-130 petition form',
  },
  {
    patterns: [
      'open i-485 form',
      'i-485 form',
      'green card form',
      'adjustment of status',
      'form i-485',
    ],
    command: { action: 'navigate', target: '/forms', params: { form: 'i-485' } },
    response: 'Opening I-485 adjustment of status form',
  },
  {
    patterns: [
      'show billing',
      'open billing',
      'view invoices',
      'billing',
      'invoices',
      'payments',
      'facturación',
    ],
    command: { action: 'navigate', target: '/billing' },
    response: 'Opening billing and invoices',
  },
  {
    patterns: [
      'show clients',
      'open clients',
      'view clients',
      'client list',
      'my clients',
      'lista de clientes',
    ],
    command: { action: 'navigate', target: '/clients' },
    response: 'Opening client list',
  },
  {
    patterns: [
      'show dashboard',
      'open dashboard',
      'analytics',
      'statistics',
      'view analytics',
    ],
    command: { action: 'navigate', target: '/dashboard' },
    response: 'Opening analytics dashboard',
  },
  {
    patterns: [
      'show immigration help',
      'open help',
      'immigration assistant',
      'get help',
      'help center',
    ],
    command: { action: 'navigate', target: '/immigration' },
    response: 'Opening immigration help center',
  },
  {
    patterns: [
      'open voice interface',
      'voice mode',
      'voice assistant',
      'talk to app',
    ],
    command: { action: 'navigate', target: '/voice' },
    response: 'Opening voice interface',
  },
  {
    patterns: [
      'open admin panel',
      'admin',
      'administrator',
      'settings',
      'system settings',
    ],
    command: { action: 'navigate', target: '/admin' },
    response: 'Opening admin panel',
  },

  // Action commands
  {
    patterns: [
      'book appointment',
      'schedule consultation',
      'book consultation',
      'make appointment',
      'schedule meeting',
      'reservar cita',
    ],
    command: { action: 'openModal', target: 'calendarBooking' },
    response: 'Opening calendar booking',
  },
  {
    patterns: [
      'send whatsapp',
      'open whatsapp',
      'message on whatsapp',
      'whatsapp message',
    ],
    command: { action: 'openModal', target: 'whatsapp' },
    response: 'Opening WhatsApp',
  },
  {
    patterns: [
      'open chat',
      'start chat',
      'virtual assistant',
      'talk to assistant',
      'chat bot',
    ],
    command: { action: 'openModal', target: 'chat' },
    response: 'Opening virtual assistant chat',
  },
  {
    patterns: [
      'close',
      'close modal',
      'close window',
      'go away',
      'exit',
      'cancel',
    ],
    command: { action: 'closeModal' },
    response: 'Closing',
  },
  {
    patterns: [
      'start camera',
      'turn on camera',
      'enable camera',
      'camera on',
    ],
    command: { action: 'startRecording' },
    response: 'Starting camera',
  },
  {
    patterns: [
      'stop camera',
      'turn off camera',
      'disable camera',
      'camera off',
      'stop recording',
    ],
    command: { action: 'stopRecording' },
    response: 'Stopping camera',
  },

  // Utility commands
  {
    patterns: [
      'help',
      'what can you do',
      'commands',
      'voice commands',
      'show commands',
      'list commands',
      'ayuda',
    ],
    command: { action: 'showHelp' },
    response: 'Here are the available voice commands',
  },
  {
    patterns: [
      'scroll up',
      'page up',
      'move up',
      'up',
    ],
    command: { action: 'scrollUp' },
    response: 'Scrolling up',
  },
  {
    patterns: [
      'scroll down',
      'page down',
      'move down',
      'down',
    ],
    command: { action: 'scrollDown' },
    response: 'Scrolling down',
  },
  {
    patterns: [
      'go back',
      'back',
      'previous page',
      'return',
      'atrás',
    ],
    command: { action: 'goBack' },
    response: 'Going back',
  },
  {
    patterns: [
      'refresh',
      'reload',
      'update page',
      'refresh page',
    ],
    command: { action: 'refresh' },
    response: 'Refreshing page',
  },
];

/**
 * Parse voice input and return matching command
 */
export function parseVoiceCommand(input: string): { command: VoiceCommand | null; response: string } {
  const normalizedInput = input.toLowerCase().trim();
  
  for (const pattern of commandPatterns) {
    for (const patternStr of pattern.patterns) {
      // Check for exact match or substring match
      if (normalizedInput.includes(patternStr.toLowerCase()) || 
          patternStr.toLowerCase().includes(normalizedInput)) {
        return {
          command: pattern.command,
          response: pattern.response,
        };
      }
    }
  }

  return {
    command: null,
    response: "I didn't understand that command. Say 'help' for available commands.",
  };
}

/**
 * Execute a voice command
 */
export function executeCommand(
  command: VoiceCommand,
  navigate?: (path: string) => void,
  callbacks?: {
    onOpenModal?: (target: string) => void;
    onCloseModal?: () => void;
    onStartRecording?: () => void;
    onStopRecording?: () => void;
    onShowHelp?: () => void;
    onScrollUp?: () => void;
    onScrollDown?: () => void;
    onGoBack?: () => void;
    onRefresh?: () => void;
  }
): void {
  switch (command.action) {
    case 'navigate':
      if (navigate && command.target) {
        navigate(command.target);
      }
      break;

    case 'openModal':
      if (callbacks?.onOpenModal && command.target) {
        callbacks.onOpenModal(command.target);
      }
      break;

    case 'closeModal':
      if (callbacks?.onCloseModal) {
        callbacks.onCloseModal();
      }
      break;

    case 'startRecording':
      if (callbacks?.onStartRecording) {
        callbacks.onStartRecording();
      }
      break;

    case 'stopRecording':
      if (callbacks?.onStopRecording) {
        callbacks.onStopRecording();
      }
      break;

    case 'showHelp':
      if (callbacks?.onShowHelp) {
        callbacks.onShowHelp();
      }
      break;

    case 'scrollUp':
      if (callbacks?.onScrollUp) {
        callbacks.onScrollUp();
      } else {
        window.scrollBy({ top: -500, behavior: 'smooth' });
      }
      break;

    case 'scrollDown':
      if (callbacks?.onScrollDown) {
        callbacks.onScrollDown();
      } else {
        window.scrollBy({ top: 500, behavior: 'smooth' });
      }
      break;

    case 'goBack':
      if (callbacks?.onGoBack) {
        callbacks.onGoBack();
      } else {
        window.history.back();
      }
      break;

    case 'refresh':
      if (callbacks?.onRefresh) {
        callbacks.onRefresh();
      } else {
        window.location.reload();
      }
      break;

    default:
      console.warn('Unknown command action:', command.action);
  }
}

/**
 * Get list of all available commands for help display
 */
export function getAvailableCommands(): { category: string; commands: { phrase: string; description: string }[] }[] {
  return [
    {
      category: 'Navigation',
      commands: [
        { phrase: 'Open client form', description: 'Go to client intake page' },
        { phrase: 'Show calendar', description: 'Open calendar page' },
        { phrase: 'Start video recording', description: 'Open video practice page' },
        { phrase: 'Open I-130 form', description: 'Go to I-130 petition form' },
        { phrase: 'Open I-485 form', description: 'Go to I-485 green card form' },
        { phrase: 'Show billing', description: 'Open invoices page' },
        { phrase: 'Show clients', description: 'View client list' },
        { phrase: 'Show dashboard', description: 'Open analytics' },
        { phrase: 'Show immigration help', description: 'Open help center' },
        { phrase: 'Go back', description: 'Return to previous page' },
      ],
    },
    {
      category: 'Actions',
      commands: [
        { phrase: 'Book appointment', description: 'Open calendar booking modal' },
        { phrase: 'Send WhatsApp', description: 'Open WhatsApp chat' },
        { phrase: 'Open chat', description: 'Open virtual assistant' },
        { phrase: 'Start camera', description: 'Turn on video camera' },
        { phrase: 'Stop camera', description: 'Turn off video camera' },
        { phrase: 'Close', description: 'Close any open modal' },
      ],
    },
    {
      category: 'Utility',
      commands: [
        { phrase: 'Help', description: 'Show all voice commands' },
        { phrase: 'Scroll up', description: 'Scroll page up' },
        { phrase: 'Scroll down', description: 'Scroll page down' },
        { phrase: 'Refresh', description: 'Reload the page' },
      ],
    },
  ];
}

/**
 * Check if browser supports speech recognition
 */
export function isSpeechRecognitionSupported(): boolean {
  return 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
}

/**
 * Check if browser supports speech synthesis
 */
export function isSpeechSynthesisSupported(): boolean {
  return 'speechSynthesis' in window;
}

/**
 * Speak text using browser's text-to-speech
 */
export function speakText(text: string, options?: {
  rate?: number;
  pitch?: number;
  volume?: number;
  lang?: string;
}): void {
  if (!isSpeechSynthesisSupported()) {
    console.warn('Speech synthesis not supported');
    return;
  }

  // Cancel any ongoing speech
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = options?.rate ?? 1;
  utterance.pitch = options?.pitch ?? 1;
  utterance.volume = options?.volume ?? 1;
  utterance.lang = options?.lang ?? 'en-US';

  window.speechSynthesis.speak(utterance);
}

/**
 * Create a speech recognition instance
 */
export function createSpeechRecognition(options?: {
  continuous?: boolean;
  interimResults?: boolean;
  lang?: string;
}): SpeechRecognition | null {
  const SpeechRecognitionAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  
  if (!SpeechRecognitionAPI) {
    return null;
  }

  const recognition = new SpeechRecognitionAPI();
  recognition.continuous = options?.continuous ?? false;
  recognition.interimResults = options?.interimResults ?? true;
  recognition.lang = options?.lang ?? 'en-US';

  return recognition;
}
