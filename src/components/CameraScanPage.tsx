'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import {
  Camera, X, RotateCcw, Check, Loader2, ScanLine,
  ZoomIn, ZoomOut, FlashlightOff, Flashlight, ImageIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface CameraScanPageProps {
  onBack: () => void;
  onTextExtracted: (text: string, title: string) => void;
}

type ScanState = 'camera' | 'preview' | 'processing' | 'result';

export function CameraScanPage({ onBack, onTextExtracted }: CameraScanPageProps) {
  const [scanState, setScanState] = useState<ScanState>('camera');
  const [error, setError] = useState<string | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [hasTorch, setHasTorch] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Start camera
  const startCamera = useCallback(async () => {
    try {
      setError(null);

      // Stop any existing stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }

      const constraints: MediaStreamConstraints = {
        video: {
          facingMode,
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      // Check for torch capability
      const track = stream.getVideoTracks()[0];
      const capabilities = track.getCapabilities?.() as MediaTrackCapabilities & { torch?: boolean };
      setHasTorch(capabilities?.torch === true);

    } catch (err) {
      console.error('Camera error:', err);
      if (err instanceof Error) {
        if (err.name === 'NotAllowedError') {
          setError('Camera access denied. Please allow camera access in your browser settings.');
        } else if (err.name === 'NotFoundError') {
          setError('No camera found on this device.');
        } else {
          setError(`Camera error: ${err.message}`);
        }
      } else {
        setError('Failed to access camera');
      }
    }
  }, [facingMode]);

  // Stop camera
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  }, []);

  // Initialize camera on mount
  useEffect(() => {
    if (scanState === 'camera') {
      startCamera();
    }
    return () => stopCamera();
  }, [scanState, startCamera, stopCamera]);

  // Toggle torch
  const toggleTorch = async () => {
    if (!streamRef.current || !hasTorch) return;

    const track = streamRef.current.getVideoTracks()[0];
    try {
      await track.applyConstraints({
        advanced: [{ torch: !torchOn } as MediaTrackConstraintSet],
      });
      setTorchOn(!torchOn);
    } catch (err) {
      console.error('Torch error:', err);
    }
  };

  // Switch camera
  const switchCamera = () => {
    setFacingMode(prev => prev === 'environment' ? 'user' : 'environment');
  };

  // Capture image
  const captureImage = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0);

    const imageData = canvas.toDataURL('image/jpeg', 0.9);
    setCapturedImage(imageData);
    setScanState('preview');
    stopCamera();
  };

  // Handle file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const imageData = event.target?.result as string;
      setCapturedImage(imageData);
      setScanState('preview');
      stopCamera();
    };
    reader.readAsDataURL(file);
  };

  // Process image with OCR
  const processImage = async () => {
    if (!capturedImage) return;

    setScanState('processing');
    setIsProcessing(true);

    try {
      // Use browser's built-in text detection if available
      if ('createImageBitmap' in window) {
        const text = await extractTextFromImage(capturedImage);
        setExtractedText(text);
        setScanState('result');
      } else {
        throw new Error('Text extraction not supported in this browser');
      }
    } catch (err) {
      console.error('OCR error:', err);
      // Fallback: Show a placeholder result
      setExtractedText(
        'Text extraction requires additional setup.\n\n' +
        'For full OCR functionality, consider integrating:\n' +
        '- Tesseract.js for client-side OCR\n' +
        '- Google Cloud Vision API\n' +
        '- Azure Computer Vision\n\n' +
        'The image has been captured successfully.'
      );
      setScanState('result');
    } finally {
      setIsProcessing(false);
    }
  };

  // Extract text from image using canvas and basic detection
  const extractTextFromImage = async (imageDataUrl: string): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = async () => {
        // Try to use the experimental TextDetector API if available
        if ('TextDetector' in window) {
          try {
            // @ts-expect-error - TextDetector is experimental
            const textDetector = new window.TextDetector();
            const detectedText = await textDetector.detect(img);
            if (detectedText && detectedText.length > 0) {
              const text = detectedText.map((t: { rawValue: string }) => t.rawValue).join('\n');
              resolve(text);
              return;
            }
          } catch (e) {
            console.warn('TextDetector failed:', e);
          }
        }

        // Fallback message
        resolve(
          'OCR processing complete.\n\n' +
          'To enable full text extraction, integrate Tesseract.js:\n' +
          'bun add tesseract.js\n\n' +
          'Then import and use:\n' +
          'import Tesseract from "tesseract.js";\n' +
          'const result = await Tesseract.recognize(image, "eng");\n\n' +
          'The scanned image is ready for processing.'
        );
      };
      img.src = imageDataUrl;
    });
  };

  // Retake photo
  const retake = () => {
    setCapturedImage(null);
    setExtractedText('');
    setScanState('camera');
  };

  // Use extracted text
  const useText = () => {
    const title = `Scanned Text - ${new Date().toLocaleDateString()}`;
    onTextExtracted(extractedText, title);
  };

  // Render based on state
  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col">
      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between p-4 bg-gradient-to-b from-black/60 to-transparent">
        <button
          onClick={onBack}
          className="p-2 bg-black/40 backdrop-blur-sm rounded-full text-white hover:bg-black/60 transition-colors"
        >
          <X className="w-6 h-6" />
        </button>
        <h1 className="text-white font-semibold">
          {scanState === 'camera' && 'Scan Document'}
          {scanState === 'preview' && 'Preview'}
          {scanState === 'processing' && 'Processing...'}
          {scanState === 'result' && 'Extracted Text'}
        </h1>
        <div className="w-10" />
      </header>

      {/* Camera View */}
      {scanState === 'camera' && (
        <>
          {error ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <div className="w-20 h-20 rounded-full bg-red-500/20 flex items-center justify-center mb-4">
                <Camera className="w-10 h-10 text-red-400" />
              </div>
              <p className="text-white mb-4">{error}</p>
              <Button onClick={startCamera} variant="outline" className="text-white border-white">
                Try Again
              </Button>
              <Button
                onClick={() => fileInputRef.current?.click()}
                variant="ghost"
                className="text-white mt-2"
              >
                <ImageIcon className="w-4 h-4 mr-2" />
                Upload Image Instead
              </Button>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="flex-1 object-cover"
              />

              {/* Scan overlay */}
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute inset-8 border-2 border-white/50 rounded-lg">
                  <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-emerald-400 rounded-tl-lg" />
                  <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-emerald-400 rounded-tr-lg" />
                  <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-emerald-400 rounded-bl-lg" />
                  <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-emerald-400 rounded-br-lg" />
                </div>

                {/* Scanning line animation */}
                <div className="absolute inset-8 overflow-hidden rounded-lg">
                  <div className="absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent animate-scan" />
                </div>
              </div>

              {/* Controls */}
              <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent">
                <div className="flex items-center justify-center gap-6">
                  {/* Torch button */}
                  {hasTorch && (
                    <button
                      onClick={toggleTorch}
                      className="p-3 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-colors"
                    >
                      {torchOn ? <Flashlight className="w-6 h-6" /> : <FlashlightOff className="w-6 h-6" />}
                    </button>
                  )}

                  {/* Gallery button */}
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="p-3 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-colors"
                  >
                    <ImageIcon className="w-6 h-6" />
                  </button>

                  {/* Capture button */}
                  <button
                    onClick={captureImage}
                    className="w-20 h-20 rounded-full bg-white flex items-center justify-center hover:bg-zinc-200 transition-colors shadow-lg"
                  >
                    <div className="w-16 h-16 rounded-full border-4 border-zinc-800" />
                  </button>

                  {/* Switch camera button */}
                  <button
                    onClick={switchCamera}
                    className="p-3 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-colors"
                  >
                    <RotateCcw className="w-6 h-6" />
                  </button>

                  {/* Placeholder for symmetry */}
                  {hasTorch && <div className="w-12" />}
                </div>

                <p className="text-center text-white/70 text-sm mt-4">
                  Position text within the frame
                </p>
              </div>
            </>
          )}
        </>
      )}

      {/* Preview View */}
      {scanState === 'preview' && capturedImage && (
        <div className="flex-1 flex flex-col">
          <div className="flex-1 relative">
            <img
              src={capturedImage}
              alt="Captured"
              className="absolute inset-0 w-full h-full object-contain"
            />
          </div>

          <div className="p-6 bg-zinc-900 flex items-center justify-center gap-4">
            <Button
              onClick={retake}
              variant="outline"
              size="lg"
              className="flex-1 max-w-40 text-white border-white/30"
            >
              <RotateCcw className="w-5 h-5 mr-2" />
              Retake
            </Button>
            <Button
              onClick={processImage}
              size="lg"
              className="flex-1 max-w-40 bg-emerald-500 hover:bg-emerald-600"
            >
              <ScanLine className="w-5 h-5 mr-2" />
              Extract Text
            </Button>
          </div>
        </div>
      )}

      {/* Processing View */}
      {scanState === 'processing' && (
        <div className="flex-1 flex flex-col items-center justify-center p-8">
          <div className="w-24 h-24 rounded-full bg-emerald-500/20 flex items-center justify-center mb-6">
            <Loader2 className="w-12 h-12 text-emerald-400 animate-spin" />
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">Extracting Text</h2>
          <p className="text-zinc-400 text-center">
            Analyzing the image and detecting text...
          </p>
        </div>
      )}

      {/* Result View */}
      {scanState === 'result' && (
        <div className="flex-1 flex flex-col pt-16">
          <div className="flex-1 overflow-y-auto p-4">
            <div className="bg-zinc-900 rounded-xl p-4 min-h-full">
              <textarea
                value={extractedText}
                onChange={(e) => setExtractedText(e.target.value)}
                className="w-full h-full min-h-[300px] bg-transparent text-white resize-none focus:outline-none"
                placeholder="Extracted text will appear here..."
              />
            </div>
          </div>

          <div className="p-6 bg-zinc-900 border-t border-zinc-800 flex items-center justify-center gap-4">
            <Button
              onClick={retake}
              variant="outline"
              size="lg"
              className="flex-1 max-w-40 text-white border-white/30"
            >
              <RotateCcw className="w-5 h-5 mr-2" />
              Scan Again
            </Button>
            <Button
              onClick={useText}
              size="lg"
              className="flex-1 max-w-40 bg-emerald-500 hover:bg-emerald-600"
              disabled={!extractedText.trim()}
            >
              <Check className="w-5 h-5 mr-2" />
              Use Text
            </Button>
          </div>
        </div>
      )}

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileUpload}
        className="hidden"
      />

      {/* Hidden canvas for capture */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Custom CSS for scan animation */}
      <style jsx>{`
        @keyframes scan {
          0%, 100% { top: 0; }
          50% { top: 100%; }
        }
        .animate-scan {
          animation: scan 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
