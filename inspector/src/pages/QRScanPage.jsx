
import React, { useRef, useEffect, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { useNavigate } from 'react-router-dom';

export default function QRScanPage() {
  const qrRef = useRef();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    let html5QrCode;
    let isMounted = true;
    async function startScanner() {
      try {
        html5QrCode = new Html5Qrcode(qrRef.current.id);
        setScanning(true);
        await html5QrCode.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: 250 },
          (decodedText) => {
            html5QrCode.stop().catch(() => {});
            if (isMounted) setScanning(false);
            navigate(`/product/${encodeURIComponent(decodedText)}`);
          },
          (scanError) => {}
        );
      } catch (err) {
        if (isMounted) {
          if (err && err.name === 'NotAllowedError') {
            setError('Camera access denied. Please allow camera permission to scan QR codes.');
          } else {
            setError('Could not start scanner. ' + (err?.message || ''));
          }
          setScanning(false);
        }
      }
    }
    startScanner();
    return () => {
      isMounted = false;
      if (html5QrCode && scanning) {
        html5QrCode.stop().catch(() => {});
      }
    };
  }, [navigate]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh]">
      <h2 className="text-2xl font-bold mb-4 text-blue-900">Scan Product QR</h2>
      {error && <div className="text-red-600 mb-4 text-center">{error}</div>}
      <div id="qr-reader" ref={qrRef} className="w-72 h-72 bg-black rounded"></div>
    </div>
  );
}
