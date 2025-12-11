import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  HandLandmarker,
  FilesetResolver,
  HandLandmarkerResult,
} from '@mediapipe/tasks-vision';

interface HandTrackerProps {
  onTensionChange?: (tension: number) => void;
  onClap?: () => void;
  onLoadingChange?: (loading: boolean) => void;
  onErrorChange?: (error: string | null) => void;
}

interface TensionHistory {
  tension: number;
  timestamp: number;
}

const HandTracker: React.FC<HandTrackerProps> = ({
  onTensionChange,
  onClap,
  onLoadingChange,
  onErrorChange,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const tensionHistoryRef = useRef<TensionHistory[]>([]);
  const lastClapTimeRef = useRef<number>(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentTension, setCurrentTension] = useState(0);

  const updateLoading = useCallback(
    (value: boolean) => {
      setLoading(value);
      onLoadingChange?.(value);
    },
    [onLoadingChange]
  );

  const updateError = useCallback(
    (value: string | null) => {
      setError(value);
      onErrorChange?.(value);
    },
    [onErrorChange]
  );

  const calculateTension = useCallback(
    (landmarks: { x: number; y: number; z: number }[]): number => {
      const wrist = landmarks[0];
      const thumb = landmarks[4];
      const index = landmarks[8];
      const middle = landmarks[12];
      const ring = landmarks[16];
      const pinky = landmarks[20];

      const distance = (
        p1: { x: number; y: number; z: number },
        p2: { x: number; y: number; z: number }
      ) => {
        return Math.sqrt(
          Math.pow(p1.x - p2.x, 2) +
            Math.pow(p1.y - p2.y, 2) +
            Math.pow(p1.z - p2.z, 2)
        );
      };

      const palmSpan = distance(thumb, pinky);

      const fingerTipDistances = [
        distance(wrist, thumb),
        distance(wrist, index),
        distance(wrist, middle),
        distance(wrist, ring),
        distance(wrist, pinky),
      ];

      const avgFingerTipDistance =
        fingerTipDistances.reduce((sum, d) => sum + d, 0) /
        fingerTipDistances.length;

      const ratio = avgFingerTipDistance / (palmSpan || 1);
      const tension = Math.max(0, Math.min(1, (ratio - 1) / 1.5));

      return tension;
    },
    []
  );

  const detectClap = useCallback(
    (tension: number) => {
      const now = Date.now();
      tensionHistoryRef.current.push({ tension, timestamp: now });

      tensionHistoryRef.current = tensionHistoryRef.current.filter(
        (entry) => now - entry.timestamp < 500
      );

      if (tensionHistoryRef.current.length < 2) return;

      const recentHistory = tensionHistoryRef.current;
      const hasLowValue = recentHistory.some((entry) => entry.tension < 0.35);
      const hasHighValue = recentHistory.some((entry) => entry.tension > 0.8);

      if (
        hasLowValue &&
        hasHighValue &&
        tension > 0.8 &&
        now - lastClapTimeRef.current > 300
      ) {
        lastClapTimeRef.current = now;
        onClap?.();
      }
    },
    [onClap]
  );

  const processFrame = useCallback(async () => {
    if (
      !videoRef.current ||
      !handLandmarkerRef.current ||
      videoRef.current.readyState !== 4
    ) {
      animationFrameRef.current = requestAnimationFrame(processFrame);
      return;
    }

    try {
      const results: HandLandmarkerResult =
        handLandmarkerRef.current.detect(videoRef.current);

      if (canvasRef.current && videoRef.current) {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          canvas.width = videoRef.current.videoWidth;
          canvas.height = videoRef.current.videoHeight;
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);

          if (results.landmarks && results.landmarks.length > 0) {
            for (const landmarks of results.landmarks) {
              ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
              ctx.lineWidth = 2;

              const connections = [
                [0, 1],
                [1, 2],
                [2, 3],
                [3, 4],
                [0, 5],
                [5, 6],
                [6, 7],
                [7, 8],
                [0, 9],
                [9, 10],
                [10, 11],
                [11, 12],
                [0, 13],
                [13, 14],
                [14, 15],
                [15, 16],
                [0, 17],
                [17, 18],
                [18, 19],
                [19, 20],
                [5, 9],
                [9, 13],
                [13, 17],
              ];

              connections.forEach(([start, end]) => {
                const startPoint = landmarks[start];
                const endPoint = landmarks[end];
                ctx.beginPath();
                ctx.moveTo(startPoint.x * canvas.width, startPoint.y * canvas.height);
                ctx.lineTo(endPoint.x * canvas.width, endPoint.y * canvas.height);
                ctx.stroke();
              });

              landmarks.forEach((landmark) => {
                ctx.fillStyle = 'rgba(0, 255, 255, 0.9)';
                ctx.beginPath();
                ctx.arc(
                  landmark.x * canvas.width,
                  landmark.y * canvas.height,
                  4,
                  0,
                  2 * Math.PI
                );
                ctx.fill();
              });
            }
          }
        }
      }

      if (results.landmarks && results.landmarks.length > 0) {
        const tension = calculateTension(results.landmarks[0]);
        setCurrentTension(tension);
        onTensionChange?.(tension);
        detectClap(tension);
      }
    } catch (err) {
      console.error('Error processing frame:', err);
    }

    animationFrameRef.current = requestAnimationFrame(processFrame);
  }, [calculateTension, onTensionChange, detectClap]);

  const initializeCamera = useCallback(async () => {
    try {
      updateError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720 },
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
      }

      return true;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to access camera';
      updateError(errorMessage);
      return false;
    }
  }, [updateError]);

  const initializeHandLandmarker = useCallback(async () => {
    try {
      const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm'
      );

      const handLandmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
            'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        numHands: 2,
      });

      handLandmarkerRef.current = handLandmarker;
      return true;
    } catch (err) {
      console.error('Error initializing HandLandmarker:', err);
      updateError('Failed to initialize hand tracking');
      return false;
    }
  }, [updateError]);

  const initialize = useCallback(async () => {
    updateLoading(true);
    updateError(null);

    const landmarkerSuccess = await initializeHandLandmarker();
    if (!landmarkerSuccess) {
      updateLoading(false);
      return;
    }

    const cameraSuccess = await initializeCamera();
    if (!cameraSuccess) {
      updateLoading(false);
      return;
    }

    if (videoRef.current) {
      videoRef.current.onloadeddata = () => {
        updateLoading(false);
        processFrame();
      };
    }
  }, [
    updateLoading,
    updateError,
    initializeHandLandmarker,
    initializeCamera,
    processFrame,
  ]);

  const handleRetry = useCallback(() => {
    cleanup();
    initialize();
  }, [initialize]);

  const cleanup = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    if (handLandmarkerRef.current) {
      handLandmarkerRef.current.close();
      handLandmarkerRef.current = null;
    }
  }, []);

  useEffect(() => {
    initialize();

    return () => {
      cleanup();
    };
  }, []);

  const visualTension = 1 - currentTension;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: '640px',
        margin: '0 auto',
      }}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          paddingBottom: '75%',
          background: 'rgba(0, 0, 0, 0.9)',
          borderRadius: '16px',
          overflow: 'hidden',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
        }}
      >
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'none',
          }}
        />
        <canvas
          ref={canvasRef}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />

        {loading && (
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              color: 'white',
              fontSize: '18px',
              fontWeight: 500,
              textAlign: 'center',
              background: 'rgba(0, 0, 0, 0.7)',
              padding: '20px 40px',
              borderRadius: '12px',
              backdropFilter: 'blur(10px)',
            }}
          >
            Initializing hand tracking...
          </div>
        )}

        {error && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(0, 0, 0, 0.8)',
              backdropFilter: 'blur(10px)',
              color: 'white',
              padding: '20px',
            }}
          >
            <div
              style={{
                fontSize: '16px',
                marginBottom: '20px',
                color: '#ff6b6b',
                textAlign: 'center',
              }}
            >
              {error}
            </div>
            <button
              onClick={handleRetry}
              style={{
                padding: '12px 32px',
                fontSize: '16px',
                fontWeight: 600,
                color: 'white',
                background: 'rgba(255, 255, 255, 0.1)',
                border: '2px solid rgba(255, 255, 255, 0.3)',
                borderRadius: '8px',
                cursor: 'pointer',
                backdropFilter: 'blur(10px)',
                transition: 'all 0.3s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.5)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)';
              }}
            >
              Retry
            </button>
          </div>
        )}

        <div
          style={{
            position: 'absolute',
            bottom: '16px',
            left: '16px',
            right: '16px',
            height: '8px',
            background: 'rgba(0, 0, 0, 0.5)',
            borderRadius: '4px',
            overflow: 'hidden',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          }}
        >
          <div
            style={{
              width: `${visualTension * 100}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #00ffff, #00ff88)',
              transition: 'width 0.1s ease',
              boxShadow: '0 0 10px rgba(0, 255, 255, 0.5)',
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default HandTracker;
