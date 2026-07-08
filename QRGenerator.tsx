import React, { useRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { motion } from 'motion/react';
import { Download, Printer, ShieldCheck, QrCode } from 'lucide-react';

interface QRGeneratorProps {
  registrationId: string;
  size?: number;
  className?: string;
  showUtilities?: boolean;
}

export default function QRGenerator({
  registrationId,
  size = 140,
  className = "",
  showUtilities = true
}: QRGeneratorProps): React.JSX.Element {
  const qrCanvasRef = useRef<HTMLCanvasElement>(null);

  const handleDownloadPNG = () => {
    if (!qrCanvasRef.current) return;
    const canvas = qrCanvasRef.current;
    const url = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `BS_ROCK_QR_${registrationId.toUpperCase()}.png`;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      return;
    }
    const qrImageSrc = qrCanvasRef.current ? qrCanvasRef.current.toDataURL('image/png') : '';
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>QR Code - ${registrationId}</title>
          <style>
            body {
              font-family: system-ui, sans-serif;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              min-height: 100vh;
              margin: 0;
              background: #fafafa;
            }
            .card {
              background: white;
              border: 1px solid #e2e8f0;
              border-radius: 16px;
              padding: 24px;
              text-align: center;
              box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
            }
            .title {
              font-size: 18px;
              font-weight: bold;
              color: #f97316;
              margin-bottom: 4px;
            }
            .subtitle {
              font-size: 11px;
              color: #64748b;
              margin-bottom: 20px;
              text-transform: uppercase;
              letter-spacing: 0.05em;
            }
            .qr-img {
              width: 180px;
              height: 180px;
              border: 1px solid #e2e8f0;
              padding: 12px;
              background: white;
              border-radius: 12px;
              margin-bottom: 16px;
            }
            .id {
              font-family: monospace;
              background: #f1f5f9;
              padding: 4px 8px;
              border-radius: 4px;
              font-weight: bold;
              color: #334155;
            }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="title">BS ROCK Connect</div>
            <div class="subtitle">Official Event Entry QR</div>
            <img class="qr-img" src="${qrImageSrc}" alt="QR" />
            <div>
              <span class="id">${registrationId.toUpperCase()}</span>
            </div>
          </div>
          <script>
            window.onload = function() { window.print(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className={`flex flex-col items-center bg-gray-50/50 p-4 rounded-2xl border border-gray-100 ${className}`} id={`qr-generator-card-${registrationId}`}>
      <div className="relative group shrink-0">
        <div className="absolute -inset-1 bg-gradient-to-r from-orange-400 to-amber-400 rounded-2xl blur-[4px] opacity-15 group-hover:opacity-30 transition duration-300" />
        
        <div className="relative bg-white rounded-xl p-3 flex flex-col items-center justify-center border border-gray-100 shadow-xs">
          {/* Scanning laser line animation simulation */}
          <div className="absolute inset-0 z-10 pointer-events-none p-3 overflow-hidden rounded-xl">
            <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-[#F57C00] to-transparent shadow-[0_0_6px_#F57C00] animate-bounce opacity-60" />
          </div>

          <QRCodeCanvas
            id={`qr-gen-canvas-${registrationId}`}
            value={registrationId}
            size={300}
            style={{ width: `${size}px`, height: `${size}px` }}
            level="Q"
            includeMargin={false}
            fgColor="#1A1A1A"
            bgColor="#FFFFFF"
            ref={qrCanvasRef}
          />
        </div>
      </div>

      <div className="text-center mt-3">
        <span className="text-[10px] font-mono font-extrabold text-[#F57C00] bg-orange-50 px-2 py-0.5 rounded border border-orange-100/30 uppercase tracking-wider">
          ID: {registrationId}
        </span>
      </div>

      {showUtilities && (
        <div className="flex gap-4 mt-3 pt-2.5 border-t border-gray-100/50 w-full justify-center">
          <button
            onClick={handleDownloadPNG}
            className="flex items-center gap-1 text-[10px] font-bold text-gray-500 hover:text-[#F57C00] transition-colors cursor-pointer"
            title="Download QR code"
            id={`qr-download-action-${registrationId}`}
          >
            <Download className="w-3 h-3" />
            <span>Download</span>
          </button>
          
          <button
            onClick={handlePrint}
            className="flex items-center gap-1 text-[10px] font-bold text-gray-500 hover:text-[#F57C00] transition-colors cursor-pointer"
            title="Print Entry pass"
            id={`qr-print-action-${registrationId}`}
          >
            <Printer className="w-3 h-3" />
            <span>Print QR</span>
          </button>
        </div>
      )}
    </div>
  );
}
