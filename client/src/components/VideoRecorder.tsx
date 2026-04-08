import { useState, useRef, useCallback, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

interface Client {
  id: string;
  firstName: string;
  lastName: string;
  caseType: string;
}

interface AnalysisResult {
  overallScore: number;
  fidgetingScore: number;
  eyeContactScore: number;
  postureScore: number;
  facialTensionScore: number;
  confidenceTrend: Array<{ timestamp: number; score: number }>;
  recommendations: Array<{ category: string; message: string; priority: string }>;
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function VideoRecorder() {
  const { token } = useAuth();
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [isLoadingClients, setIsLoadingClients] = useState(true);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showPreview, setShowPreview] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const previewRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Fetch clients on mount
  useEffect(() => {
    const fetchClients = async () => {
      try {
        const response = await fetch(`${API_URL}/api/clients`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        
        if (response.ok) {
          const result = await response.json();
          if (result.success) {
            setClients(result.data);
            if (result.data.length > 0) {
              setSelectedClientId(result.data[0].id);
            }
          }
        }
      } catch (error) {
        console.error('Failed to fetch clients:', error);
      } finally {
        setIsLoadingClients(false);
      }
    };

    fetchClients();
  }, [token]);

  const startCamera = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720, facingMode: 'user' },
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100,
        }
      });
      
      setStream(mediaStream);
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      alert('Could not access camera. Please ensure you have granted permission.');
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  }, [stream]);

  const startRecording = () => {
    if (!stream) return;
    
    chunksRef.current = [];
    
    // Try different MIME types for better compatibility
    const mimeTypes = [
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm',
      'video/mp4',
    ];
    
    let selectedMimeType = '';
    for (const mimeType of mimeTypes) {
      if (MediaRecorder.isTypeSupported(mimeType)) {
        selectedMimeType = mimeType;
        break;
      }
    }
    
    const options: MediaRecorderOptions = selectedMimeType 
      ? { mimeType: selectedMimeType, videoBitsPerSecond: 2500000 }
      : {};
    
    const mediaRecorder = new MediaRecorder(stream, options);
    mediaRecorderRef.current = mediaRecorder;
    
    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        chunksRef.current.push(e.data);
      }
    };
    
    mediaRecorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { 
        type: selectedMimeType || 'video/webm' 
      });
      setRecordedBlob(blob);
      setShowPreview(true);
      
      if (previewRef.current) {
        previewRef.current.src = URL.createObjectURL(blob);
      }
    };
    
    // Collect data every 1 second for smoother recording
    mediaRecorder.start(1000);
    setIsRecording(true);
    
    // Start timer
    setRecordingTime(0);
    timerRef.current = setInterval(() => {
      setRecordingTime(prev => prev + 1);
    }, 1000);
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
  };

  const submitVideo = async () => {
    if (!recordedBlob || !selectedClientId) return;
    
    setIsAnalyzing(true);
    setUploadProgress(0);
    
    try {
      // Create form data for multipart upload
      const formData = new FormData();
      formData.append('video', recordedBlob, `interview-${Date.now()}.webm`);
      formData.append('clientId', selectedClientId);
      formData.append('duration', recordingTime.toString());
      
      // Upload with progress tracking using XMLHttpRequest
      const uploadResult = await new Promise<any>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        
        xhr.upload.addEventListener('progress', (e) => {
          if (e.lengthComputable) {
            const progress = Math.round((e.loaded / e.total) * 100);
            setUploadProgress(progress);
          }
        });
        
        xhr.addEventListener('load', () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve(JSON.parse(xhr.responseText));
          } else {
            reject(new Error(`Upload failed: ${xhr.statusText}`));
          }
        });
        
        xhr.addEventListener('error', () => {
          reject(new Error('Upload failed'));
        });
        
        xhr.open('POST', `${API_URL}/api/video/analyze`);
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
        xhr.send(formData);
      });
      
      if (uploadResult.success) {
        setAnalysis(uploadResult.data);
        setShowPreview(false);
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Failed to upload video. Please try again.');
    } finally {
      setIsAnalyzing(false);
      setUploadProgress(0);
    }
  };

  const retakeVideo = () => {
    setRecordedBlob(null);
    setShowPreview(false);
    setAnalysis(null);
    chunksRef.current = [];
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getScoreColor = (score: number) => {
    if (score >= 70) return 'text-green-600';
    if (score >= 40) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBg = (score: number) => {
    if (score >= 70) return 'bg-green-100 text-green-800';
    if (score >= 40) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold mb-4">🎥 Interview Practice</h2>
        <p className="text-gray-600 mb-6">
          Practice your immigration interview. Our AI will analyze your body language and provide feedback.
        </p>

        {/* Client Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Client
          </label>
          {isLoadingClients ? (
            <div className="animate-pulse h-10 bg-gray-200 rounded"></div>
          ) : clients.length === 0 ? (
            <div className="text-sm text-amber-600 bg-amber-50 p-3 rounded">
              No clients found. Please <a href="/intake" className="underline">add a client first</a>.
            </div>
          ) : (
            <select
              value={selectedClientId}
              onChange={(e) => setSelectedClientId(e.target.value)}
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-2 border"
            >
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.firstName} {client.lastName} - {client.caseType}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Camera Preview */}
        <div className="relative bg-gray-900 rounded-lg overflow-hidden mb-6">
          {!stream ? (
            <div className="aspect-video flex items-center justify-center">
              <button
                onClick={startCamera}
                className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
              >
                📷 Start Camera
              </button>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="w-full aspect-video object-cover"
              />
              
              {isRecording && (
                <div className="absolute top-4 left-4 flex items-center space-x-2 bg-red-600 text-white px-3 py-1 rounded-full">
                  <div className="w-3 h-3 bg-white rounded-full animate-pulse" />
                  <span className="font-mono">{formatTime(recordingTime)}</span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Video Preview */}
        {showPreview && (
          <div className="mb-6 bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold mb-3">Preview</h3>
            <video
              ref={previewRef}
              controls
              className="w-full rounded-lg mb-4"
            />
            <div className="flex justify-center space-x-4">
              <button
                onClick={retakeVideo}
                className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
              >
                🔄 Retake
              </button>
              <button
                onClick={submitVideo}
                disabled={isAnalyzing}
                className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
              >
                {isAnalyzing ? 'Analyzing...' : '✓ Submit for Analysis'}
              </button>
            </div>
          </div>
        )}

        {/* Controls */}
        {stream && !showPreview && (
          <div className="flex justify-center space-x-4 mb-6">
            {!isRecording ? (
              <button
                onClick={startRecording}
                disabled={!selectedClientId || clients.length === 0}
                className="px-8 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                🔴 Start Recording
              </button>
            ) : (
              <button
                onClick={stopRecording}
                className="px-8 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
              >
                ⏹️ Stop Recording
              </button>
            )}
            
            <button
              onClick={stopCamera}
              className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
            >
              📷 Stop Camera
            </button>
          </div>
        )}

        {/* Upload Progress */}
        {isAnalyzing && uploadProgress > 0 && (
          <div className="mb-6">
            <div className="flex justify-between text-sm text-gray-600 mb-1">
              <span>Uploading video... ({uploadProgress}%)</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Analysis Loading */}
        {isAnalyzing && uploadProgress === 0 && (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-primary-600 border-t-transparent mb-2" />
            <p className="text-gray-600">Analyzing your interview... This may take a moment.</p>
          </div>
        )}

        {/* Analysis Results */}
        {analysis && !isAnalyzing && (
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-xl font-bold mb-4">📊 Analysis Results</h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-white rounded-lg p-4 text-center">
                <p className="text-gray-500 text-xs mb-1">Overall Nervousness</p>
                <div className={`text-2xl font-bold ${getScoreColor((1 - analysis.overallScore) * 100)}`}>
                  {Math.round(analysis.overallScore * 100)}%
                </div>
              </div>
              
              <div className="bg-white rounded-lg p-4 text-center">
                <p className="text-gray-500 text-xs mb-1">Eye Contact</p>
                <div className={`text-2xl font-bold ${getScoreColor(analysis.eyeContactScore * 100)}`}>
                  {Math.round(analysis.eyeContactScore * 100)}%
                </div>
              </div>
              
              <div className="bg-white rounded-lg p-4 text-center">
                <p className="text-gray-500 text-xs mb-1">Posture</p>
                <div className={`text-2xl font-bold ${getScoreColor(analysis.postureScore * 100)}`}>
                  {Math.round(analysis.postureScore * 100)}%
                </div>
              </div>
              
              <div className="bg-white rounded-lg p-4 text-center">
                <p className="text-gray-500 text-xs mb-1">Fidgeting</p>
                <div className={`text-2xl font-bold ${getScoreColor((1 - analysis.fidgetingScore) * 100)}`}>
                  {Math.round(analysis.fidgetingScore * 100)}%
                </div>
              </div>
            </div>

            {/* Recommendations */}
            {analysis.recommendations.length > 0 && (
              <div className="mb-6">
                <h4 className="font-semibold mb-3">Recommendations</h4>
                <div className="space-y-2">
                  {analysis.recommendations.map((rec, index) => (
                    <div
                      key={index}
                      className={`p-3 rounded-lg ${
                        rec.priority === 'high' 
                          ? 'bg-red-50 border-l-4 border-red-500' 
                          : rec.priority === 'medium'
                          ? 'bg-yellow-50 border-l-4 border-yellow-500'
                          : 'bg-blue-50 border-l-4 border-blue-500'
                      }`}
                    >
                      <p className="text-sm">{rec.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={retakeVideo}
              className="w-full px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              🎥 Record Another Interview
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
