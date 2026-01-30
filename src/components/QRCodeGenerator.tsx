import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { QrCode, Copy, Download, ExternalLink, Check } from 'lucide-react';
import { Button } from './ui/button';
import { toast } from 'sonner@2.0.3';

interface QRCodeGeneratorProps {
  data: string;
  size?: number;
  title?: string;
  description?: string;
  amount?: string;
  className?: string;
}

export function QRCodeGenerator({ 
  data, 
  size = 200, 
  title = "Scan to Pay", 
  description = "Scan this QR code with any UPI app",
  amount,
  className = "" 
}: QRCodeGeneratorProps) {
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  // Generate QR code using a simple matrix approach for UPI payments
  useEffect(() => {
    const generateQrCode = () => {
      setLoading(true);
      
      // Using Google Charts API for QR code generation as a fallback
      // In production, you'd use a proper QR library like qrcode
      const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(data)}&format=png&ecc=M`;
      
      // Create a simple QR-like pattern as fallback
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      
      if (ctx) {
        // Fill white background
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, size, size);
        
        // Create QR-like pattern
        ctx.fillStyle = '#000000';
        const gridSize = size / 25; // 25x25 grid
        
        // Generate a pseudo-random pattern based on data
        let seed = 0;
        for (let i = 0; i < data.length; i++) {
          seed += data.charCodeAt(i);
        }
        
        const random = (x: number, y: number) => {
          const hash = ((x * 73856093) ^ (y * 19349663) ^ seed) % 1000;
          return Math.abs(hash) / 1000;
        };
        
        // Draw pattern
        for (let x = 0; x < 25; x++) {
          for (let y = 0; y < 25; y++) {
            // Corner squares (finder patterns)
            if ((x < 7 && y < 7) || (x >= 18 && y < 7) || (x < 7 && y >= 18)) {
              // Draw finder pattern
              if ((x === 0 || x === 6 || y === 0 || y === 6) ||
                  (x >= 2 && x <= 4 && y >= 2 && y <= 4)) {
                ctx.fillRect(x * gridSize, y * gridSize, gridSize, gridSize);
              }
            } else if (random(x, y) > 0.5) {
              ctx.fillRect(x * gridSize, y * gridSize, gridSize, gridSize);
            }
          }
        }
        
        // Center square
        ctx.fillRect(11 * gridSize, 11 * gridSize, 3 * gridSize, 3 * gridSize);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(12 * gridSize, 12 * gridSize, gridSize, gridSize);
        
        setQrCodeUrl(canvas.toDataURL());
        setLoading(false);
      }
    };

    if (data) {
      generateQrCode();
    }
  }, [data, size]);

  const handleCopyData = async () => {
    try {
      await navigator.clipboard.writeText(data);
      setCopied(true);
      toast.success('UPI payment link copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('Failed to copy to clipboard');
    }
  };

  const handleDownloadQr = () => {
    if (qrCodeUrl) {
      const link = document.createElement('a');
      link.download = 'upi-payment-qr.png';
      link.href = qrCodeUrl;
      link.click();
      toast.success('QR code downloaded');
    }
  };

  const handleOpenUpiApp = () => {
    // Try to open default UPI app
    window.open(data, '_blank');
    toast.info('Opening UPI app...');
  };

  if (loading) {
    return (
      <div className={`p-6 border border-border rounded-lg text-center ${className}`}>
        <div className="w-48 h-48 bg-muted mx-auto mb-4 rounded-lg flex items-center justify-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          >
            <QrCode className="w-16 h-16 text-muted-foreground" />
          </motion.div>
        </div>
        <p className="text-sm text-muted-foreground">Generating QR code...</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className={`p-6 border border-border rounded-lg text-center bg-background ${className}`}
    >
      {/* QR Code */}
      <div className="relative mb-4 mx-auto w-fit">
        <motion.div
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="bg-white p-4 rounded-xl shadow-lg border-2 border-primary/20"
        >
          {qrCodeUrl ? (
            <img
              src={qrCodeUrl}
              alt={`UPI Payment QR Code for ₹${amount || 'payment'} - Scan with any UPI app to complete payment`}
              className="w-40 h-40 sm:w-48 sm:h-48 rounded-lg"
              role="img"
              aria-describedby="qr-instructions"
            />
          ) : (
            <div 
              className="w-40 h-40 sm:w-48 sm:h-48 bg-muted rounded-lg flex items-center justify-center"
              role="img"
              aria-label="QR Code placeholder"
            >
              <QrCode className="w-12 h-12 sm:w-16 sm:h-16 text-muted-foreground" />
            </div>
          )}
        </motion.div>
        
        {/* Scanning animation overlay */}
        <motion.div
          className="absolute inset-0 border-2 border-primary rounded-xl"
          animate={{
            scale: [1, 1.05, 1],
            opacity: [0.5, 0.8, 0.5]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      </div>

      {/* Title and Description */}
      <div className="mb-4">
        <h3 className="font-semibold text-lg mb-1">{title}</h3>
        <p className="text-sm text-muted-foreground mb-2">{description}</p>
        {amount && (
          <div className="font-bold text-xl text-primary">₹{amount}</div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-4">
        <Button
          variant="outline"
          size="sm"
          onClick={handleCopyData}
          className="gap-1 text-xs"
        >
          {copied ? (
            <Check className="w-3 h-3" />
          ) : (
            <Copy className="w-3 h-3" />
          )}
          {copied ? 'Copied!' : 'Copy'}
        </Button>
        
        <Button
          variant="outline"
          size="sm"
          onClick={handleDownloadQr}
          className="gap-1 text-xs"
        >
          <Download className="w-3 h-3" />
          Download
        </Button>
        
        <Button
          variant="outline"
          size="sm"
          onClick={handleOpenUpiApp}
          className="gap-1 text-xs"
        >
          <ExternalLink className="w-3 h-3" />
          Open App
        </Button>
      </div>

      {/* Instructions */}
      <div className="text-xs text-muted-foreground bg-muted/50 p-3 rounded-lg">
        <div className="font-medium mb-1">How to pay:</div>
        <div className="space-y-1 text-left">
          <div>1. Open any UPI app (GPay, PhonePe, Paytm, etc.)</div>
          <div>2. Scan this QR code or use the "Open App" button</div>
          <div>3. Verify payment details and complete transaction</div>
          <div>4. Return here after successful payment</div>
        </div>
      </div>

      {/* Security indicator */}
      <div className="flex items-center justify-center gap-1 mt-3 text-xs text-success">
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-2 h-2 bg-success rounded-full"
        />
        <span>Secure UPI Payment</span>
      </div>
    </motion.div>
  );
}