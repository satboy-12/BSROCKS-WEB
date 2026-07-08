import React, { useRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { motion } from 'motion/react';
import { ParticipantRegistration } from '../types';
import { Download, Printer, ShieldCheck, Sparkles, AlertCircle } from 'lucide-react';

interface QRCodeVisualizerProps {
  registration: ParticipantRegistration;
  key?: string;
}

export default function QRCodeVisualizer({ registration }: QRCodeVisualizerProps): React.JSX.Element {
  const qrCanvasRef = useRef<HTMLCanvasElement>(null);

  // Encode structured participant details for the staff verification scanner
  // Format: {participantID}_{eventID}_{registrationID}
  const qrValue = `${registration.userId}_${registration.eventId}_${registration.id}`;

  const handleDownloadPNG = () => {
    if (!qrCanvasRef.current) return;
    
    // Create a temporary link element to trigger the download of high-DPI canvas content
    const canvas = qrCanvasRef.current;
    const url = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `BS_ROCK_PASS_${registration.id.toUpperCase()}.png`;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrintPass = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Pop-up blocker is preventing the print dialog. Please allow popups for this site.');
      return;
    }

    const qrImageSrc = qrCanvasRef.current ? qrCanvasRef.current.toDataURL('image/png') : '';

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Entry Pass - ${registration.id.toUpperCase()}</title>
          <style>
            body {
              font-family: 'Inter', system-ui, sans-serif;
              color: #212121;
              margin: 0;
              padding: 40px;
              display: flex;
              justify-content: center;
              align-items: center;
              min-height: 100vh;
              background-color: #FAFAFA;
            }
            .pass-card {
              width: 450px;
              background: white;
              border: 2px solid #E0E0E0;
              border-radius: 20px;
              padding: 30px;
              box-shadow: 0 4px 20px rgba(0,0,0,0.05);
              text-align: center;
              position: relative;
            }
            .header {
              border-bottom: 2px dashed #F57C00;
              padding-bottom: 15px;
              margin-bottom: 20px;
            }
            .brand {
              font-size: 20px;
              font-weight: 800;
              color: #F57C00;
              letter-spacing: 1px;
            }
            .subtitle {
              font-size: 10px;
              text-transform: uppercase;
              color: #757575;
              font-weight: 600;
              margin-top: 2px;
            }
            .event-title {
              font-size: 16px;
              font-weight: 700;
              margin: 10px 0;
              color: #212121;
            }
            .qr-container {
              margin: 25px 0;
              display: flex;
              justify-content: center;
              align-items: center;
            }
            .qr-image {
              width: 180px;
              height: 180px;
              border: 1px solid #E0E0E0;
              padding: 10px;
              border-radius: 12px;
              background: #FFF;
            }
            .meta-grid {
              display: grid;
              grid-cols: 2;
              grid-template-columns: 1fr 1fr;
              gap: 15px;
              text-align: left;
              font-size: 12px;
              margin-top: 20px;
              border-top: 1px solid #EEEEEE;
              padding-top: 15px;
            }
            .meta-item label {
              font-size: 9px;
              font-weight: bold;
              color: #9E9E9E;
              text-transform: uppercase;
              display: block;
              margin-bottom: 2px;
            }
            .meta-item value {
              font-weight: 600;
              color: #424242;
            }
            .pass-id {
              font-family: monospace;
              background: #F5F5F5;
              padding: 4px 8px;
              border-radius: 4px;
              font-size: 11px;
              font-weight: bold;
              color: #F57C00;
            }
            .footer-note {
              font-size: 10px;
              color: #9E9E9E;
              margin-top: 20px;
              font-weight: 500;
            }
            @media print {
              body { background: white; padding: 0; }
              .pass-card { border: none; box-shadow: none; margin: auto; }
            }
          </style>
        </head>
        <body>
          <div class="pass-card">
            <div class="header">
              <div class="brand">BS ROCK Connect</div>
              <div class="subtitle">Official Event Entry Pass</div>
            </div>
            
            <div class="event-title">${registration.eventTitle}</div>
            
            <div class="qr-container">
              <img src="${qrImageSrc}" class="qr-image" alt="QR Code" />
            </div>

            <div class="meta-grid">
              <div class="meta-item">
                <label>Participant Name</label>
                <value>${registration.userName}</value>
              </div>
              <div class="meta-item" style="text-align: right;">
                <label>Verification Pass ID</label>
                <span class="pass-id">${registration.id.toUpperCase()}</span>
              </div>
              <div class="meta-item">
                <label>Payment Status</label>
                <value style="color: #2E7D32; font-weight: bold;">${registration.paymentStatus.toUpperCase()}</value>
              </div>
              <div class="meta-item" style="text-align: right;">
                <label>Registered Date</label>
                <value>${new Date(registration.createdAt).toLocaleDateString()}</value>
              </div>
            </div>

            <div class="footer-note">
              Please present this pass at the gate entry check-in station.
            </div>
          </div>
          <script>
            window.onload = function() {
              window.print();
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="bg-white rounded-2xl border border-orange-100 p-5 flex flex-col md:flex-row gap-5 items-center justify-between shadow-sm relative overflow-hidden" id={`qr-visualizer-container-${registration.id}`}>
      
      {/* Real scannable High-DPI QR Code */}
      <div className="relative group shrink-0">
        {/* Soft elegant glowing ring background */}
        <div className="absolute -inset-1 bg-gradient-to-r from-orange-400 to-amber-400 rounded-2xl blur-xs opacity-20 group-hover:opacity-45 transition duration-500" />
        
        <div className="relative w-36 h-36 bg-white rounded-xl p-3 flex flex-col items-center justify-center border border-orange-100 shadow-sm">
          {/* Active laser-line scanning simulator overlay */}
          <div className="absolute inset-0 z-10 pointer-events-none p-3 overflow-hidden rounded-xl">
            <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-[#F57C00] to-transparent shadow-[0_0_8px_#F57C00] animate-bounce opacity-80" />
          </div>

          <QRCodeCanvas
            id={`qr-canvas-${registration.id}`}
            value={qrValue}
            size={300} // High physical resolution for extremely crisp scanning and file downloads
            style={{ width: '100%', height: '100%' }} // Fluidly scale within the container CSS bounds
            level="H" // High error correction level for reliable physical screen scanning
            includeMargin={false}
            fgColor="#1A1A1A"
            bgColor="#FFFFFF"
            ref={qrCanvasRef}
          />
        </div>
      </div>

      {/* Verification pass details & metadata */}
      <div className="flex-1 space-y-3.5 w-full">
        <div>
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-mono font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-md uppercase tracking-wider">
              PASS ID: {registration.id}
            </span>
            <span className="flex items-center gap-1 text-[9px] text-emerald-600 font-bold bg-emerald-50 px-1.5 py-0.5 rounded-full">
              <ShieldCheck className="w-3 h-3 text-emerald-500" />
              <span>Secured pass</span>
            </span>
          </div>
          <h4 className="text-sm font-bold text-gray-900 font-display mt-1.5 leading-tight">
            {registration.eventTitle}
          </h4>
        </div>

        {/* Verification checklist items */}
        <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-[11px] border-t border-b border-gray-50 py-3">
          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${registration.checkedIn ? 'bg-emerald-500 shadow-[0_0_4px_#10B981]' : 'bg-gray-200'}`} />
            <span className="text-gray-500 font-medium">Gate Check-In: <strong className={registration.checkedIn ? 'text-emerald-600 font-bold' : 'text-gray-700 font-normal'}>{registration.checkedIn ? 'Verified' : 'Pending'}</strong></span>
          </div>

          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${registration.foodDistributed ? 'bg-[#F57C00] shadow-[0_0_4px_#F57C00]' : 'bg-gray-200'}`} />
            <span className="text-gray-500 font-medium">Food Voucher: <strong className={registration.foodDistributed ? 'text-orange-600 font-bold' : 'text-gray-700 font-normal'}>{registration.foodDistributed ? 'Distributed' : 'Awaiting'}</strong></span>
          </div>

          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${registration.medalDistributed ? 'bg-amber-400 shadow-[0_0_4px_#FBBF24]' : 'bg-gray-200'}`} />
            <span className="text-gray-500 font-medium">Award Medal: <strong className={registration.medalDistributed ? 'text-amber-600 font-bold' : 'text-gray-700 font-normal'}>{registration.medalDistributed ? 'Claimed' : 'Awaiting'}</strong></span>
          </div>

          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${registration.certificateDistributed ? 'bg-indigo-500 shadow-[0_0_4px_#6366F1]' : 'bg-gray-200'}`} />
            <span className="text-gray-500 font-medium">Certificate: <strong className={registration.certificateDistributed ? 'text-indigo-600 font-bold' : 'text-gray-700 font-normal'}>{registration.certificateDistributed ? 'Issued' : 'Awaiting'}</strong></span>
          </div>
        </div>

        {/* Action utility row */}
        <div className="flex items-center justify-between text-xs pt-0.5">
          <span className="text-[10px] text-gray-400 uppercase font-semibold">
            Status: <strong className="text-emerald-600 font-bold">PAID</strong>
          </span>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={handleDownloadPNG}
              className="text-[11px] font-bold text-gray-500 hover:text-[#F57C00] transition-colors flex items-center gap-1 cursor-pointer"
              title="Download pass as high-resolution PNG"
              id={`download-qr-btn-${registration.id}`}
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PNG</span>
            </button>
            
            <button 
              onClick={handlePrintPass}
              className="text-[11px] font-bold text-gray-500 hover:text-[#F57C00] transition-colors flex items-center gap-1 cursor-pointer"
              title="Print official paper entry ticket"
              id={`print-qr-btn-${registration.id}`}
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Pass</span>
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
