import { useEffect, useRef, useState, useCallback } from 'react';
import { FaceMesh } from '@mediapipe/face_mesh';
import { Camera } from '@mediapipe/camera_utils';
import { drawConnectors, drawLandmarks } from '@mediapipe/drawing_utils';
import { FACEMESH_TESSELATION, FACEMESH_RIGHT_EYE, FACEMESH_LEFT_EYE, FACEMESH_FACE_OVAL, FACEMESH_LIPS } from '@mediapipe/face_mesh';

interface FaceMetrics {
  eyeContact: number;
  blinkRate: number;
  facialTension: number;
  headStability: number;
  microExpressions: number;
  overallNervousness: number;
}

interface MediaPipeFaceMeshProps {
  onMetricsUpdate: (metrics: FaceMetrics) => void;
  onFrameData: (frameData: any) => void;
  isRecording: boolean;
  width?: number;
  height?: number;
  showOverlay?: boolean;
}

// Calculate eye aspect ratio (EAR) for blink detection
function calculateEyeAspectRatio(eyeLandmarks: any[]): number {
  if (eyeLandmarks.length < 6) return 1;
  
  // Vertical distances
  const v1 = Math.hypot(
    eyeLandmarks[1].x - eyeLandmarks[5].x,
    eyeLandmarks[1].y - eyeLandmarks[5].y
  );
  const v2 = Math.hypot(
    eyeLandmarks[2].x - eyeLandmarks[4].x,
    eyeLandmarks[2].y - eyeLandmarks[4].y
  );
  
  // Horizontal distance
  const h = Math.hypot(
    eyeLandmarks[0].x - eyeLandmarks[3].x,
    eyeLandmarks[0].y - eyeLandmarks[3].y
  );
  
  return (v1 + v2) / (2 * h);
}

// Calculate head pose stability
function calculateHeadStability(current: any, previous: any): number {
  if (!previous) return 1;
  
  const nose = current[1]; // Nose tip
  const prevNose = previous[1];
  
  const movement = Math.hypot(nose.x - prevNose.x, nose.y - prevNose.y);
  return Math.max(0, 1 - movement * 10);
}

// Detect facial tension through micro-movements
function calculateFacialTension(current: any[], previous: any[]): number {
  if (!previous || previous.length === 0) return 0;
  
  // Key facial points for tension detection
  const tensionPoints = [9, 185, 61, 291, 13, 14]; // Forehead, brow, jaw
  let totalMovement = 0;
  
  for (const idx of tensionPoints) {
    if (current[idx] && previous[idx]) {
      const movement = Math.hypot(
        current[idx].x - previous[idx].x,
        current[idx].y - previous[idx].y
      );
      totalMovement += movement;
    }
  }
  
  return Math.min(1, totalMovement * 5);
}

// Detect micro-expressions through rapid facial changes
function calculateMicroExpressions(current: any[], history: any[][]): number {
  if (history.length < 5) return 0;
  
  // Focus on mouth and eyebrow regions
  const expressionPoints = [61, 291, 70, 300, 105, 334];
  let totalVariance = 0;
  
  for (const idx of expressionPoints) {
    const values = history.slice(-5).map(frame => frame[idx]).filter(Boolean);
    if (values.length > 1) {
      const mean = values.reduce((a, b) => a + b.y, 0) / values.length;
      const variance = values.reduce((acc, v) => acc + Math.pow(v.y - mean, 2), 0) / values.length;
      totalVariance += variance;
    }
  }
  
  return Math.min(1, totalVariance * 100);
}

// Calculate eye contact score based on gaze direction
function calculateEyeContact(landmarks: any[]): number {
  // Get iris centers (approximated)
  const leftIris = landmarks[468]; // Left iris center
  const rightIris = landmarks[473]; // Right iris center
  
  if (!leftIris || !rightIris) return 0.5;
  
  // Calculate relative iris position within eye
  const leftEye = [landmarks[33], landmarks[133]]; // Left eye corners
  const rightEye = [landmarks[362], landmarks[263]]; // Right eye corners
  
  // Check if looking straight ahead
  const leftGaze = Math.abs(leftIris.x - (leftEye[0].x + leftEye[1].x) / 2);
  const rightGaze = Math.abs(rightIris.x - (rightEye[0].x + rightEye[1].x) / 2);
  
  const avgGaze = (leftGaze + rightGaze) / 2;
  return Math.max(0, 1 - avgGaze * 5);
}

export function MediaPipeFaceMesh({
  onMetricsUpdate,
  onFrameData,
  isRecording,
  width = 640,
  height = 480,
  showOverlay = true,
}: MediaPipeFaceMeshProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const faceMeshRef = useRef<FaceMesh | null>(null);
  const cameraRef = useRef<Camera | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Metrics tracking
  const metricsRef = useRef<{
    blinkCount: number;
    lastBlinkTime: number;
    eyeOpenHistory: number[];
    frameHistory: any[][];
    previousLandmarks: any[];
    startTime: number;
  }>({
    blinkCount: 0,
    lastBlinkTime: 0,
    eyeOpenHistory: [],
    frameHistory: [],
    previousLandmarks: [],
    startTime: Date.now(),
  });

  const processFrame = useCallback((results: any) => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    
    if (!canvas || !video) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Clear canvas
    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw video frame
    ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);
    
    if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
      const landmarks = results.multiFaceLandmarks[0];
      const metrics = metricsRef.current;
      
      // Draw landmarks if overlay is enabled
      if (showOverlay) {
        drawConnectors(ctx, landmarks, FACEMESH_TESSELATION, {
          color: '#00FF00',
          lineWidth: 0.5,
        });
        drawConnectors(ctx, landmarks, FACEMESH_RIGHT_EYE, { color: '#FF3030' });
        drawConnectors(ctx, landmarks, FACEMESH_LEFT_EYE, { color: '#30FF30' });
        drawConnectors(ctx, landmarks, FACEMESH_FACE_OVAL, { color: '#E0E0E0' });
        drawConnectors(ctx, landmarks, FACEMESH_LIPS, { color: '#E0E0E0' });
      }
      
      // Extract eye landmarks for blink detection
      const leftEye = [landmarks[33], landmarks[160], landmarks[158], landmarks[133], landmarks[153], landmarks[144]];
      const rightEye = [landmarks[362], landmarks[385], landmarks[387], landmarks[263], landmarks[373], landmarks[380]];
      
      // Calculate EAR for both eyes
      const leftEAR = calculateEyeAspectRatio(leftEye);
      const rightEAR = calculateEyeAspectRatio(rightEye);
      const avgEAR = (leftEAR + rightEAR) / 2;
      
      // Blink detection
      const BLINK_THRESHOLD = 0.2;
      const now = Date.now();
      if (avgEAR < BLINK_THRESHOLD && now - metrics.lastBlinkTime > 300) {
        metrics.blinkCount++;
        metrics.lastBlinkTime = now;
      }
      
      // Update history
      metrics.eyeOpenHistory.push(avgEAR);
      if (metrics.eyeOpenHistory.length > 30) metrics.eyeOpenHistory.shift();
      
      metrics.frameHistory.push(landmarks);
      if (metrics.frameHistory.length > 30) metrics.frameHistory.shift();
      
      // Calculate metrics
      const eyeContact = calculateEyeContact(landmarks);
      const headStability = calculateHeadStability(landmarks, metrics.previousLandmarks);
      const facialTension = calculateFacialTension(landmarks, metrics.previousLandmarks);
      const microExpressions = calculateMicroExpressions(landmarks, metrics.frameHistory);
      
      // Calculate blink rate (blinks per minute)
      const elapsedMinutes = (now - metrics.startTime) / 60000;
      const blinkRate = elapsedMinutes > 0 ? Math.round(metrics.blinkCount / elapsedMinutes) : 0;
      
      // Calculate overall nervousness score
      const normalizedBlinkRate = Math.min(1, Math.abs(blinkRate - 15) / 20); // Optimal ~15 blinks/min
      const overallNervousness = Math.min(1, 
        (1 - eyeContact) * 0.3 +
        normalizedBlinkRate * 0.2 +
        facialTension * 0.25 +
        microExpressions * 0.15 +
        (1 - headStability) * 0.1
      );
      
      const faceMetrics: FaceMetrics = {
        eyeContact,
        blinkRate,
        facialTension,
        headStability,
        microExpressions,
        overallNervousness,
      };
      
      onMetricsUpdate(faceMetrics);
      
      // Send frame data if recording
      if (isRecording) {
        onFrameData({
          faceLandmarks: landmarks.map((l: any) => [l.x, l.y, l.z]),
          timestamp: now,
          metrics: faceMetrics,
        });
      }
      
      metrics.previousLandmarks = landmarks;
      
      // Draw metrics overlay
      if (showOverlay) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(10, 10, 200, 120);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '12px Arial';
        ctx.fillText(`Eye Contact: ${Math.round(eyeContact * 100)}%`, 15, 30);
        ctx.fillText(`Blink Rate: ${blinkRate}/min`, 15, 50);
        ctx.fillText(`Head Stability: ${Math.round(headStability * 100)}%`, 15, 70);
        ctx.fillText(`Nervousness: ${Math.round(overallNervousness * 100)}%`, 15, 90);
        ctx.fillText(`Recording: ${isRecording ? 'ON' : 'OFF'}`, 15, 110);
      }
    }
    
    ctx.restore();
  }, [isRecording, onMetricsUpdate, onFrameData, showOverlay]);

  useEffect(() => {
    let isMounted = true;
    
    const initializeFaceMesh = async () => {
      try {
        const faceMesh = new FaceMesh({
          locateFile: (file) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
          },
        });
        
        faceMesh.setOptions({
          maxNumFaces: 1,
          refineLandmarks: true,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });
        
        faceMesh.onResults(processFrame);
        
        faceMeshRef.current = faceMesh;
        
        if (videoRef.current && isMounted) {
          const camera = new Camera(videoRef.current, {
            onFrame: async () => {
              if (faceMeshRef.current) {
                await faceMeshRef.current.send({ image: videoRef.current! });
              }
            },
            width,
            height,
          });
          
          cameraRef.current = camera;
          await camera.start();
          setIsInitialized(true);
        }
      } catch (err) {
        console.error('Failed to initialize FaceMesh:', err);
        if (isMounted) {
          setError('Failed to initialize camera or face tracking. Please ensure camera permissions are granted.');
        }
      }
    };
    
    initializeFaceMesh();
    
    return () => {
      isMounted = false;
      cameraRef.current?.stop();
      faceMeshRef.current?.close();
    };
  }, [width, height, processFrame]);

  if (error) {
    return (
      <div className="aspect-video bg-gray-900 rounded-lg flex items-center justify-center">
        <div className="text-center p-6">
          <div className="text-red-500 text-4xl mb-2">⚠️</div>
          <p className="text-white">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <video
        ref={videoRef}
        className="hidden"
        playsInline
      />
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="w-full rounded-lg"
        style={{ aspectRatio: `${width}/${height}` }}
      />
      
      {!isInitialized && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900 rounded-lg">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto"></div>
            <p className="text-white mt-2">Initializing camera...</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default MediaPipeFaceMesh;
