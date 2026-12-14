import { useState, useRef, useEffect } from 'react';
import { Link2, Upload, Camera, X } from 'lucide-react';
import { compressImage } from '../utils/compressImage';

export default function ImageInput({ label, value, onChange, required = false }) {
  const [mode, setMode] = useState('link');
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [processing, setProcessing] = useState(false);

  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setProcessing(true);
    try {
      const compressed = await compressImage(file);
      onChange(compressed);
    } catch {
      alert('Could not process the selected image.');
    } finally {
      setProcessing(false);
      e.target.value = '';
    }
  };

  const startCamera = async () => {
    setMode('camera');
    setCameraError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      }, 50);
    } catch {
      setCameraError('Camera access denied or unavailable on this device.');
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);

    setProcessing(true);
    canvas.toBlob(
      async (blob) => {
        if (blob) {
          const compressed = await compressImage(blob);
          onChange(compressed);
        }
        setProcessing(false);
        stopCamera();
      },
      'image/jpeg',
      0.85
    );
  };

  return (
    <div className="border border-tb-brown/45 p-5 bg-tb-light/40 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="text-xs uppercase tracking-[0.14em] font-medium text-tb-dark">
          {label} {required && <span className="text-tb-orange">*</span>}
        </label>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              stopCamera();
              setMode('link');
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs border transition-colors duration-300 ${
              mode === 'link'
                ? 'bg-tb-dark text-tb-white border-tb-dark'
                : 'bg-tb-white text-tb-dark border-tb-brown/50 hover:border-tb-dark'
            }`}
          >
            <Link2 className="w-3.5 h-3.5" />
            Link
          </button>

          <button
            type="button"
            onClick={() => {
              stopCamera();
              setMode('upload');
              fileInputRef.current?.click();
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs border transition-colors duration-300 ${
              mode === 'upload'
                ? 'bg-tb-dark text-tb-white border-tb-dark'
                : 'bg-tb-white text-tb-dark border-tb-brown/50 hover:border-tb-dark'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            Upload
          </button>

          <button
            type="button"
            onClick={startCamera}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs border transition-colors duration-300 ${
              mode === 'camera'
                ? 'bg-tb-dark text-tb-white border-tb-dark'
                : 'bg-tb-white text-tb-dark border-tb-brown/50 hover:border-tb-dark'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            Camera
          </button>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {mode === 'link' && !cameraOpen && (
        <input
          type="url"
          placeholder="https://example.com/kurti.jpg"
          value={value.startsWith('data:') ? '' : value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-3.5 py-2.5 bg-tb-white border border-tb-brown/50 text-sm focus:outline-none focus:border-tb-dark transition-colors"
        />
      )}

      {mode === 'upload' && !cameraOpen && (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-full py-3.5 border border-dashed border-tb-brown text-sm text-tb-dark/70 hover:border-tb-dark hover:text-tb-dark bg-tb-white transition-colors"
        >
          {processing ? 'Compressing image...' : 'Choose an image from your device'}
        </button>
      )}

      {cameraError && <p className="text-xs text-tb-orange">{cameraError}</p>}

      {cameraOpen && (
        <div className="space-y-3">
          <div className="overflow-hidden bg-tb-black aspect-[4/3] max-h-72 mx-auto">
            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
          </div>
          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={capturePhoto}
              className="px-5 py-2 bg-tb-dark hover:bg-tb-orange text-tb-white text-xs uppercase tracking-widest transition-colors"
            >
              Capture
            </button>
            <button
              type="button"
              onClick={stopCamera}
              className="px-5 py-2 bg-tb-white border border-tb-brown/60 text-tb-dark text-xs uppercase tracking-widest hover:border-tb-dark transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {value && !cameraOpen && (
        <div className="flex items-center gap-4 pt-1">
          <img
            src={value}
            alt="Preview"
            className="w-14 h-18 object-cover border border-tb-brown/40 bg-tb-white"
          />
          <div className="flex-1 text-xs text-tb-dark/65 truncate">
            {value.startsWith('data:') ? 'Ready (Compressed device/camera image)' : value}
          </div>
          <button
            type="button"
            onClick={() => onChange('')}
            className="p-2 text-tb-dark/60 hover:text-tb-orange transition-colors"
            title="Remove image"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}