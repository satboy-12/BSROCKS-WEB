import React, { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { Camera, CameraOff, RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react';

interface CameraQRScannerProps {
  onScanSuccess: (decodedValue: string) => void;
  onClose: () => void;
}

export default function CameraQRScanner({ onScanSuccess, onClose }: CameraQRScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [successVal, setSuccessVal] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    // Start camera stream on mount
    async function startCamera() {
      try {
        setError(null);
        const constraints = {
          video: { facingMode: 'environment' } // Prefer rear camera on mobile devices
        };
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        streamRef.current = stream;
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.setAttribute('playsinline', 'true'); // Required for iOS
          videoRef.current.play();
          setCameraActive(true);
          // Start the continuous scanning loop
          animationFrameRef.current = requestAnimationFrame(scanLoop);
        }
      } catch (err: any) {
        console.error('Error accessing camera:', err);
        setError(
          err?.name === 'NotAllowedError' 
            ? 'Camera permission denied. Please grant permission in your browser.' 
            : 'Unable to access any camera devices. Please ensure a camera is connected.'
        );
      }
    }

    startCamera();

    // Clean up camera stream and animation frame on unmount
    return () => {
      stopCamera();
    };
  }, []);

  const stopCamera = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const scanLoop = () => {
    if (!videoRef.current || !canvasRef.current) {
      animationFrameRef.current = requestAnimationFrame(scanLoop);
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    // Wait until video has loaded dimensions
    if (video.readyState === video.HAVE_ENOUGH_DATA && ctx) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Get image data from canvas and search for QR code using jsQR
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: 'dontInvert',
      });

      if (code && code.data) {
        // QR Code detected!
        setSuccessVal(code.data);
        stopCamera();
        // Fire scan success callback after a short visual delay
        setTimeout(() => {
          onScanSuccess(code.data);
        }, 800);
        return;
      }
    }

    animationFrameRef.current = requestAnimationFrame(scanLoop);
  };

  return (
    <div className="bg-gray-950 rounded-xl overflow-hidden relative border border-gray-800 flex flex-col items-center justify-center p-4 aspect-video shadow-inner">
      {/* Hidden Canvas used for frame capture & decoding */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Real Live Video Frame */}
      {cameraActive && !successVal && (
        <video 
          ref={videoRef} 
          className="w-full h-full object-cover absolute inset-0 rounded-xl"
          style={{ transform: 'scaleX(1)' }}
        />
      )}

      {/* QR scanner targeted visual viewport boundaries overlay */}
      {cameraActive && !successVal && (
        <div className="absolute inset-0 z-10 pointer-events-none flex flex-col items-center justify-center p-6">
          {/* Neon scan corner framing */}
          <div className="w-56 h-56 border-2 border-dashed border-white/40 rounded-xl relative flex items-center justify-center">
            <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-[#F57C00] -mt-1 -ml-1 rounded-tl-lg" />
            <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-[#F57C00] -mt-1 -mr-1 rounded-tr-lg" />
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-[#F57C00] -mb-1 -ml-1 rounded-bl-lg" />
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-[#F57C00] -mb-1 -mr-1 rounded-br-lg" />
            
            {/* Active glowing scanning laser effect */}
            <div className="w-full h-0.5 bg-[#FFC107] shadow-[0_0_12px_#F57C00] absolute animate-bounce" />
          </div>

          <p className="text-[10px] text-white/80 font-medium font-mono tracking-wider bg-black/60 px-3 py-1 rounded-full mt-4 backdrop-blur-xs">
            ALIGN PASS QR IN THE SCREEN TARGET
          </p>
        </div>
      )}

      {/* Decryption Success Notification State */}
      {successVal && (
        <div className="absolute inset-0 z-20 bg-emerald-950/95 flex flex-col items-center justify-center p-6 text-center animate-fade-in">
          <div className="w-14 h-14 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg mb-3 animate-scale-up">
            <CheckCircle2 className="w-8 h-8 text-white" />
          </div>
          <h4 className="text-sm font-bold text-white font-display">QR Code Decrypted!</h4>
          <p className="text-[10px] text-emerald-300 font-mono mt-1 break-all max-w-xs bg-emerald-900/30 p-2 rounded-lg border border-emerald-800/30">
            {successVal}
          </p>
          <p className="text-[10px] text-gray-400 mt-2 animate-pulse">Loading registration data...</p>
        </div>
      )}

      {/* Error / Device Fail State */}
      {error && (
        <div className="absolute inset-0 z-20 bg-red-950/95 flex flex-col items-center justify-center p-6 text-center animate-fade-in">
          <div className="w-12 h-12 bg-red-500/20 border border-red-500/30 text-red-400 rounded-full flex items-center justify-center mb-3">
            <CameraOff className="w-6 h-6" />
          </div>
          <p className="text-xs text-white font-bold max-w-xs">{error}</p>
          <div className="flex gap-2.5 mt-4">
            <button
              onClick={() => {
                setError(null);
                window.location.reload();
              }}
              className="bg-red-500 hover:bg-red-600 text-white text-[10px] font-bold px-3 py-2 rounded-lg cursor-pointer transition-colors"
            >
              Reload Page
            </button>
            <button
              onClick={onClose}
              className="bg-gray-800 hover:bg-gray-700 text-gray-300 text-[10px] font-bold px-3 py-2 rounded-lg cursor-pointer transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Loading Camera State */}
      {!cameraActive && !error && !successVal && (
        <div className="space-y-2 text-center py-6">
          <RefreshCw className="w-8 h-8 text-orange-500 animate-spin mx-auto mb-2" />
          <p className="text-xs text-gray-300 font-bold font-mono">Initializing Camera Device...</p>
          <p className="text-[10px] text-gray-500">Please grant video access permissions if prompted by your browser.</p>
        </div>
      )}
    </div>
  );
}
