import express from 'express';
import { z } from 'zod';
import OpenAI from 'openai';

const router = express.Router();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'mock-key'
});

// Mock RAG database - in production, use vector DB
const immigrationKnowledge = [
  {
    topic: 'I-485 Adjustment of Status',
    content: 'Form I-485 is used to apply for lawful permanent resident status. Required documents include: passport-style photos, birth certificate, copy of passport, Form I-94, proof of lawful entry, medical examination (Form I-693).'
  },
  {
    topic: 'Naturalization N-400',
    content: 'Form N-400 is the Application for Naturalization. Requirements: 5 years as permanent resident (3 years if married to US citizen), continuous residence, physical presence, good moral character, English proficiency, civics knowledge.'
  },
  {
    topic: 'Asylum I-589',
    content: 'Form I-589 is for asylum and withholding of removal. Must file within 1 year of arrival unless changed circumstances. Can include spouse and children under 21. Work authorization after 150 days pending.'
  },
  {
    topic: 'H-1B Visa',
    content: 'H-1B is a specialty occupation visa. Requires: bachelor\'s degree or higher, job offer from US employer, Labor Condition Application (LCA). Annual cap of 85,000 (65,000 regular + 20,000 advanced degree).'
  },
  {
    topic: 'Deportation Defense',
    content: 'Removal proceedings options: Cancellation of removal (10 years presence, good moral character, exceptional hardship to US citizen family), Asylum, Withholding of removal, CAT protection, Adjustment of status.'
  }
];

const AskSchema = z.object({
  question: z.string(),
  caseType: z.string().optional() // e.g., 'family', 'employment', 'asylum', 'deportation'
});

// POST /api/immigration/ask - Ask immigration question
router.post('/ask', async (req, res) => {
  try {
    const { question, caseType } = AskSchema.parse(req.body);
    
    // In production: use vector similarity search + GPT-4
    // Mock response for MVP
    const relevantInfo = immigrationKnowledge.find(k => 
      question.toLowerCase().includes(k.topic.toLowerCase().split(' ')[0])
    );
    
    res.json({
      success: true,
      question,
      answer: relevantInfo ? relevantInfo.content : 
        `This is a mock response. In production, this would query a vector database of immigration law documents and provide a GPT-4 generated answer with citations.`,
      sources: relevantInfo ? [relevantInfo.topic] : [],
      confidence: relevantInfo ? 0.85 : 0.5,
      disclaimer: 'This is general information only. Consult with a licensed immigration attorney for legal advice.'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : 'Invalid request'
    });
  }
});

// GET /api/immigration/topics - Get available topics
router.get('/topics', (req, res) => {
  res.json({
    topics: immigrationKnowledge.map(k => k.topic)
  });
});

// POST /api/immigration/practice-questions - Generate practice interview questions
router.post('/practice-questions', async (req, res) => {
  try {
    const { caseType = 'general' } = req.body;
    
    const questions: Record<string, string[]> = {
      'general': [
        'What is your full name?',
        'When and where were you born?',
        'What is your current immigration status?',
        'Have you ever been arrested or convicted of a crime?',
        'Why are you seeking immigration benefits?'
      ],
      'naturalization': [
        'How long have you been a permanent resident?',
        'Have you traveled outside the US in the past 5 years?',
        'Can you name the three branches of government?',
        'What is the capital of your state?',
        'Who wrote the Declaration of Independence?'
      ],
      'asylum': [
        'What happened in your home country that made you leave?',
        'When did this happen?',
        'Did you report this to the police?',
        'Are you afraid to return to your country? Why?',
        'Have you ever been a member of a political group?'
      ],
      'family': [
        'How did you meet your spouse?',
        'When did you get married?',
        'Where does your spouse live?',
        'What does your spouse do for work?',
        'Have you met each other\'s families?'
      ]
    };
    
    res.json({
      success: true,
      caseType,
      questions: questions[caseType] || questions['general']
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to generate questions'
    });
  }
});

export default router;
