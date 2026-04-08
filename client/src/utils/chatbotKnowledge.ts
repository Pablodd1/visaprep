/**
 * Chatbot Knowledge Base for DealFlow Immigration Assistant
 * Trained on immigration law basics and firm services
 */

export interface KnowledgeItem {
  keywords: string[];
  responses: string[];
  category: 'services' | 'forms' | 'pricing' | 'process' | 'general' | 'hours';
}

export const chatbotKnowledge: KnowledgeItem[] = [
  // Services
  {
    keywords: ['service', 'help', 'offer', 'do you do', 'immigration', 'visa', 'green card'],
    responses: [
      "We offer comprehensive immigration services including:\n\n• Family-based petitions (I-130)\n• Adjustment of Status (I-485)\n• Work authorization (I-765)\n• Naturalization (N-400)\n• Asylum applications\n• Deportation defense\n• Consular processing\n\nWhat type of case are you dealing with? I'm here to help! ",
      "Our firm specializes in making immigration simple and stress-free. We handle everything from family petitions to citizenship applications. What brings you here today?",
    ],
    category: 'services',
  },
  {
    keywords: ['family', 'spouse', 'marriage', 'married', 'husband', 'wife', 'petition'],
    responses: [
      "Family-based immigration is one of our specialties! <br><br>For spouses of US citizens, we typically file:\n• I-130 (Petition for Alien Relative)\n• I-485 (Adjustment of Status) - if in the US\n• Or consular processing - if abroad\n\nThe process usually takes 10-18 months. Would you like to schedule a consultation to discuss your specific situation?",
      "Bringing family together is beautiful work! <br><br>We help with:\n• Spouse petitions\n• Parent petitions\n• Child petitions\n• Sibling petitions\n\nEach has different timelines and requirements. What's your relationship to the US citizen or permanent resident?",
    ],
    category: 'services',
  },
  {
    keywords: ['work', 'employment', 'job', 'ead', 'work permit', 'i-765'],
    responses: [
      "Work authorization is crucial while your case is pending! <br><br>We can help you file Form I-765 to get an Employment Authorization Document (EAD). It's usually processed in 3-5 months.\n\nAre you filing based on a pending adjustment of status, asylum, or another category?",
      "Need to work legally in the US? We got you! <br><br>The I-765 application allows you to work while your main immigration case processes. We can even help you get a Social Security card at the same time!",
    ],
    category: 'services',
  },
  {
    keywords: ['citizenship', 'naturalization', 'n-400', 'citizen', 'uscis test'],
    responses: [
      "Becoming a US citizen is an exciting milestone! <br><br>Requirements include:\n• 3-5 years as a permanent resident\n• Good moral character\n• Pass English and civics test\n• Interview with USCIS\n\nWe help you prepare for every step, including practice interviews! Would you like to know if you're eligible?",
      "Citizenship through naturalization typically takes 8-12 months. We don't just file the paperwork - we help you PASS the interview with confidence through our video practice sessions! ",
    ],
    category: 'services',
  },
  {
    keywords: ['asylum', 'refugee', 'persecution', 'fear', 'country'],
    responses: [
      "Asylum cases are deeply personal and require careful handling. <br><br>You must apply within 1 year of arriving in the US (with some exceptions). We help gather evidence, prepare your declaration, and represent you at the asylum interview or in immigration court.\n\nYour safety and future matter to us. How can we help?",
    ],
    category: 'services',
  },

  // Forms
  {
    keywords: ['i-130', 'petition for alien relative', 'form i-130'],
    responses: [
      "Form I-130 is the Petition for Alien Relative - the first step in family-based immigration. It establishes the qualifying relationship between the US citizen/permanent resident and the foreign relative.\n\nProcessing time: 10-13 months\nFiling fee: $535\n\nNeed help with this form?",
    ],
    category: 'forms',
  },
  {
    keywords: ['i-485', 'adjustment of status', 'form i-485', 'green card application'],
    responses: [
      "Form I-485 is how you apply for a green card while inside the United States. This is called 'Adjustment of Status'.\n\nYou can file this if:\n• You have an approved I-130 petition\n• You're the immediate relative of a US citizen\n• You have a current priority date\n\nProcessing: 8-14 months\nFiling fee: $1,140 + $85 biometrics\n\nIt's a complex form - let us help!",
    ],
    category: 'forms',
  },
  {
    keywords: ['i-765', 'work authorization', 'ead', 'work permit'],
    responses: [
      "Form I-765 gets you a work permit (EAD card) while your case processes. This is FREE to file with a pending I-485!\n\nProcessing: 3-5 months\nFiling fee: $410 (or $0 with pending I-485)\n\nYou can also use this to get a Social Security number.",
    ],
    category: 'forms',
  },
  {
    keywords: ['n-400', 'naturalization form', 'citizenship form'],
    responses: [
      "Form N-400 is your Application for Naturalization - your path to becoming a US citizen!\n\nProcessing: 8-12 months\nFiling fee: $640 + $85 biometrics\n\nWe help you fill it out AND prepare for the interview with our practice video sessions!",
    ],
    category: 'forms',
  },
  {
    keywords: ['documents', 'what do i need', 'paperwork', 'evidence'],
    responses: [
      "Common documents needed for immigration cases:\n\n• Passport (all pages)\n• Birth certificate (translated if needed)\n• Marriage certificate (if applicable)\n• Divorce decrees (if applicable)\n• I-94 or entry records\n• Prior immigration documents\n• Criminal records (if any)\n• Tax returns (for sponsors)\n\nEvery case is different though! Book a consultation and we'll give you a complete checklist.",
    ],
    category: 'forms',
  },

  // Pricing
  {
    keywords: ['price', 'cost', 'fee', 'how much', 'payment', 'expensive'],
    responses: [
      "We believe in transparent pricing! Here are our typical fees:\n\n• Initial Consultation: $150 (credited to your case if you hire us)\n• I-130 Petition: $1,500 - $2,500\n• I-485 Package: $3,000 - $4,500\n• N-400 Naturalization: $1,500 - $2,000\n• Asylum Application: $4,000 - $6,000\n\nPayment plans available! Everyone deserves quality representation.",
      "Immigration is an investment in your future. We offer:\n✓ Transparent flat fees\n✓ Payment plans\n✓ No hidden costs\n✓ Money-back guarantee on consultations\n\nSchedule a consultation and we'll discuss your specific case pricing.",
    ],
    category: 'pricing',
  },
  {
    keywords: ['consultation', 'consulta', 'appointment', 'meeting', 'book'],
    responses: [
      "I'd love to set up a consultation for you! <br><br>During our consultation, we'll:\n• Review your immigration history\n• Discuss your options\n• Create a strategy\n• Answer all your questions\n\nThe $150 consultation fee is credited toward your case if you hire us.\n\nWould you like me to check our calendar for availability?",
    ],
    category: 'pricing',
  },
  {
    keywords: ['payment plan', 'payment', 'installments', 'pay later'],
    responses: [
      "Yes, we offer flexible payment plans! <br><br>We know immigration costs can be overwhelming, so we let you pay in installments:\n• 50% to start\n• 25% at filing\n• 25% before interview\n\nOr we can customize a plan that works for your budget. Your future shouldn't be limited by money.",
    ],
    category: 'pricing',
  },

  // Process/Timelines
  {
    keywords: ['how long', 'timeline', 'time', 'wait', 'processing time'],
    responses: [
      "Processing times vary by case type:\n\n• I-130 Petition: 10-13 months\n• I-485 (Green Card): 8-14 months\n• I-765 (Work Permit): 3-5 months\n• N-400 (Citizenship): 8-12 months\n• Asylum: 6 months - several years\n\nThese are estimates and can change. We'll give you realistic timelines during your consultation!",
    ],
    category: 'process',
  },
  {
    keywords: ['interview', 'uscis interview', 'prepare', 'nervous', 'scared'],
    responses: [
      "The interview can feel scary, but preparation is everything! <br><br>That's exactly why we built our Video Practice feature! You can:\n• Practice common questions\n• Record yourself answering\n• Get AI feedback on nervousness\n• Build confidence\n\nMany people who practice with us feel confident going in! Want to try it?",
      "Feeling nervous about your interview? That's completely normal! <br><br>The best antidote to nervousness is preparation. Our system helps you practice until you feel ready. We've helped hundreds of people pass their interviews with confidence!",
    ],
    category: 'process',
  },
  {
    keywords: ['status', 'check case', 'where is my case', 'receipt number'],
    responses: [
      "You can check your case status anytime at:\n<https://egov.uscis.gov/>\n\nYou'll need your receipt number (starts with 3 letters like MSC, LIN, or SRC).\n\nWe also track all our clients' cases and proactively update you when there's news. You're never left wondering!",
    ],
    category: 'process',
  },

  // Hours/Contact
  {
    keywords: ['hour', 'open', 'time', 'schedule', 'when', 'available'],
    responses: [
      "Our office hours are:\n\nMonday - Friday: 9:00 AM - 6:00 PM\nSaturday: 10:00 AM - 2:00 PM (by appointment)\nSunday: Closed\n\nWe also offer evening appointments for those who work during the day. Your convenience matters!",
    ],
    category: 'hours',
  },
  {
    keywords: ['location', 'address', 'where are you', 'office', 'miami'],
    responses: [
      "We're conveniently located in Miami, Florida to serve the immigrant community.\n\nWe also work with clients nationwide and internationally through video calls. Distance is never a barrier to getting great legal help!",
    ],
    category: 'hours',
  },
  {
    keywords: ['phone', 'call', 'number', 'whatsapp', 'text'],
    responses: [
      "You can reach us at:\n\n📞 Phone: (305) 555-DEAL\n📱 WhatsApp: Click the green button at the bottom left\n📧 Email: info@dealflow.law\n\nWe respond to WhatsApp messages quickly - it's often the fastest way to reach us!",
    ],
    category: 'hours',
  },
  {
    keywords: ['spanish', 'español', 'hablas español', 'creole', 'kreyol'],
    responses: [
      "¡Sí, hablamos español! <br><br>Our team is fully bilingual in English and Spanish. We also have Creole speakers available. Immigration is complex enough - you deserve to understand everything in your preferred language! ",
      "Wi pale Kreyol tou! (We speak Creole too!) <br><br>We understand that immigration matters are deeply personal, and discussing them in your native language matters. Spanish, English, or Creole - we're here for you.",
    ],
    category: 'hours',
  },

  // General/Welcome
  {
    keywords: ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'hola', 'bonjour'],
    responses: [
      "Hello! Welcome to DealFlow! <br><br>I'm your virtual assistant, here to help with immigration questions, schedule consultations, or just chat about your concerns. How can I make your day better? ",
      "Hi there! <br><br>Thanks for reaching out. Immigration journeys can feel overwhelming, but you don't have to do it alone. I'm here to help! What brings you here today?",
      "Hey! Welcome! <br><br>Whether you're just starting to explore your options or ready to file, I'm here to guide you. What would you like to know?",
    ],
    category: 'general',
  },
  {
    keywords: ['thank', 'thanks', 'gracias', 'merci'],
    responses: [
      "You're so welcome! <br><br>It's truly our pleasure to help. Immigration is a journey, and we're honored to be part of yours. Is there anything else I can help you with?",
      "De nada! / You're welcome! <br><br>We're here whenever you need us. Don't hesitate to reach out with any questions, big or small!",
    ],
    category: 'general',
  },
  {
    keywords: ['bye', 'goodbye', 'see you', 'adios'],
    responses: [
      "Goodbye! Take care! <br><br>Remember, we're always here when you need us. Have a wonderful day! ",
      "Bye for now! <br><br>Feel free to come back anytime you have questions. We're rooting for your immigration success!",
    ],
    category: 'general',
  },
  {
    keywords: ['deportation', 'removal', 'court', 'ice', 'detained'],
    responses: [
      "Deportation defense is urgent and serious. <br><br>If you or a loved one is in removal proceedings or detained, time is critical. We handle:\n• Bond hearings\n• Removal defense\n• Cancellation of removal\n• Asylum in court\n• Appeals\n\nPlease call us immediately at (305) 555-DEAL or click the WhatsApp button for urgent assistance.",
    ],
    category: 'services',
  },
  {
    keywords: ['rfe', 'request for evidence', 'denial', 'notice of intent to deny'],
    responses: [
      "Received an RFE (Request for Evidence)? Don't panic! <br><br>This is USCIS asking for more information - it's common and manageable. The key is responding quickly and completely within the deadline (usually 87 days).\n\nWe help clients respond to RFEs all the time. Bring it in and we'll handle it together!",
    ],
    category: 'process',
  },
  {
    keywords: ['stressed', 'worried', 'anxious', 'scared', 'help me'],
    responses: [
      "I hear you, and I want you to know that your feelings are completely valid. Immigration is one of the most stressful things a person can go through.\n\nBut here's the truth: you've already taken the hardest step by reaching out for help. We're going to figure this out together, one step at a time.\n\nTake a deep breath. You're not alone in this journey. <br><br>What specifically is worrying you most right now?",
    ],
    category: 'general',
  },
];

/**
 * Get a response based on user input
 * Uses simple keyword matching
 */
export function getBotResponse(input: string): string {
  const lowerInput = input.toLowerCase();
  
  // Find matching knowledge items
  const matches = chatbotKnowledge.filter(item => 
    item.keywords.some(keyword => lowerInput.includes(keyword))
  );

  if (matches.length > 0) {
    // Pick a random response from the first match
    const match = matches[0];
    const randomIndex = Math.floor(Math.random() * match.responses.length);
    return match.responses[randomIndex];
  }

  // Default responses when no match found
  const defaultResponses = [
    "That's a great question! I'd love to connect you with our team for a detailed answer. Would you like to schedule a consultation?",
    "I want to make sure you get the most accurate information for your specific situation. Can you tell me a bit more about your case?",
    "Thanks for asking! Immigration law is complex and personalized. The best way to get a complete answer is through a consultation. Should we book one?",
    "I appreciate you reaching out! To give you the best guidance, I'd like to learn more about your situation. What type of immigration case are you dealing with?",
    "That's important to know! Let me get you connected with our team who can provide detailed guidance. Would you like to book an appointment?",
  ];

  return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
}

/**
 * Check if input is asking to book a consultation
 */
export function isBookingIntent(input: string): boolean {
  const bookingKeywords = [
    'book', 'schedule', 'appointment', 'consultation', 'consulta', 
    'cita', 'meeting', 'available', 'when can i come', 'when can we meet'
  ];
  const lowerInput = input.toLowerCase();
  return bookingKeywords.some(keyword => lowerInput.includes(keyword));
}

/**
 * Check if user wants to speak to a human
 */
export function isHumanRequest(input: string): boolean {
  const humanKeywords = [
    'human', 'person', 'agent', 'attorney', 'lawyer', 'speak to someone',
    'real person', 'talk to someone', 'call me', 'hablar con alguien'
  ];
  const lowerInput = input.toLowerCase();
  return humanKeywords.some(keyword => lowerInput.includes(keyword));
}

/**
 * Get quick reply suggestions based on conversation context
 */
export function getQuickReplies(lastMessage: string): string[] {
  const lowerMsg = lastMessage.toLowerCase();
  
  if (lowerMsg.includes('service') || lowerMsg.includes('help')) {
    return ['Family petitions', 'Work permits', 'Citizenship', 'Book consultation'];
  }
  
  if (lowerMsg.includes('form') || lowerMsg.includes('i-130') || lowerMsg.includes('i-485')) {
    return ['I need I-130 help', 'I-485 questions', 'Document checklist', 'Book consultation'];
  }
  
  if (lowerMsg.includes('price') || lowerMsg.includes('cost')) {
    return ['Payment plans', 'Book consultation', 'What\'s included'];
  }
  
  if (lowerMsg.includes('consultation') || lowerMsg.includes('book')) {
    return ['This week', 'Next week', 'Morning', 'Evening'];
  }
  
  return ['Services', 'Pricing', 'Book consultation', 'Speak to human'];
}

/**
 * Get welcome message
 */
export function getWelcomeMessage(): string {
  return `Hi there! <br><br>Welcome to DealFlow Immigration Services! <br>I'm your virtual assistant, here to help with:\n• Immigration questions\n• Booking consultations\n• General guidance\n\nHow can I help you today? `;
}
