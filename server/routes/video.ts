import express from 'express';
import { z } from 'zod';

const router = express.Router();

// Schema for video analysis request
const VideoAnalysisSchema = z.object({
  videoData: z.string(), // base64 encoded video
  clientId: z.string().uuid()
});

// Mock nervousness detection (replace with MediaPipe integration)
function analyzeNervousness(videoData: string) {
  const mockMetrics = {
    eyeContact: Math.random() * 100,
    fidgeting: Math.random() * 100,
    voiceTremor: Math.random() * 100,
    facialTension: Math.random() * 100,
    postureShift: Math.random() * 100
  };
  
  const nervousnessScore = Math.round(
    (mockMetrics.fidgeting * 0.3 +
     mockMetrics.voiceTremor * 0.25 +
     mockMetrics.facialTension * 0.25 +
     (100 - mockMetrics.eyeContact) * 0.2)
  );
  
  const truthConfidence = Math.round(100 - nervousnessScore + (Math.random() * 20 - 10));
  
  return {
    nervousnessScore: Math.max(0, Math.min(100, nervousnessScore)),
    truthConfidence: Math.max(0, Math.min(100, truthConfidence)),
    metrics: mockMetrics,
    timestamp: new Date().toISOString()
  };
}

// POST /api/video/analyze
router.post('/analyze', async (req, res) => {
  try {
    const { videoData, clientId } = VideoAnalysisSchema.parse(req.body);
    const analysis = analyzeNervousness(videoData);
    
    res.json({
      success: true,
      clientId,
      analysis
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : 'Invalid request'
    });
  }
});

// GET /api/video/sessions/:clientId
router.get('/sessions/:clientId', async (req, res) => {
  const { clientId } = req.params;
  
  res.json({
    clientId,
    sessions: [
      {
        id: 'session-1',
        date: new Date(Date.now() - 86400000).toISOString(),
        nervousnessScore: 65,
        truthConfidence: 70
      },
      {
        id: 'session-2',
        date: new Date().toISOString(),
        nervousnessScore: 45,
        truthConfidence: 85
      }
    ]
  });
});

export default router;
