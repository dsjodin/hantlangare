'use client';

import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';

interface QRCodeDisplayProps {
  siteCode: string;
  siteName: string;
}

export default function QRCodeDisplay({ siteCode, siteName }: QRCodeDisplayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState<string | null>(null);

  const siteUrl = `${
    typeof window !== 'undefined' ? window.location.origin : ''
  }/s/${siteCode}`;

  useEffect(() => {
    if (canvasRef.current) {
      QRCode.toCanvas(
        canvasRef.current,
        siteUrl,
        {
          width: 300,
          margin: 2,
          color: {
            dark: '#000000',
            light: '#ffffff',
          },
        },
        (err) => {
          if (err) {
            setError('Failed to generate QR code');
            console.error(err);
          }
        }
      );
    }
  }, [siteUrl]);

  const handleDownload = () => {
    if (canvasRef.current) {
      const url = canvasRef.current.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `site-${siteCode}-qr.png`;
      link.href = url;
      link.click();
    }
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow && canvasRef.current) {
      const url = canvasRef.current.toDataURL('image/png');
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>QR Code - ${siteName}</title>
            <style>
              body {
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                min-height: 100vh;
                margin: 0;
                font-family: Arial, sans-serif;
              }
              h1 {
                font-size: 24px;
                margin-bottom: 10px;
              }
              p {
                font-size: 16px;
                color: #666;
                margin-bottom: 20px;
              }
              img {
                max-width: 400px;
              }
              @media print {
                body {
                  padding: 20px;
                }
              }
            </style>
          </head>
          <body>
            <h1>${siteName}</h1>
            <p>Site Code: ${siteCode}</p>
            <img src="${url}" alt="QR Code" />
            <p style="margin-top: 20px;">Scan to log time at this site</p>
            <p>${siteUrl}</p>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
      }, 250);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6 space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Site QR Code</h2>
        <p className="text-sm text-gray-600">
          Workers can scan this code with their phone to quickly access time logging for this
          site
        </p>
      </div>

      {/* QR Code */}
      <div className="flex justify-center p-6 bg-gray-50 rounded-lg">
        {error ? (
          <div className="text-center text-danger-600">
            <p>{error}</p>
          </div>
        ) : (
          <canvas ref={canvasRef} className="border-4 border-white shadow-lg" />
        )}
      </div>

      {/* Site Info */}
      <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
        <div className="space-y-2">
          <div>
            <span className="text-sm font-medium text-gray-700">Site Code:</span>
            <p className="text-lg font-bold text-primary-600">{siteCode}</p>
          </div>
          <div>
            <span className="text-sm font-medium text-gray-700">URL:</span>
            <p className="text-sm text-gray-900 break-all">{siteUrl}</p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-3">
        <button
          onClick={handleDownload}
          className="w-full bg-primary-600 text-white py-3 rounded-md hover:bg-primary-700 transition font-medium"
        >
          Download QR Code
        </button>
        <button
          onClick={handlePrint}
          className="w-full bg-gray-600 text-white py-3 rounded-md hover:bg-gray-700 transition font-medium"
        >
          Print QR Code
        </button>
      </div>

      {/* Instructions */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h3 className="font-medium text-gray-900 mb-2">Instructions:</h3>
        <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700">
          <li>Print or display this QR code at the construction site</li>
          <li>Workers scan the code with their phone camera</li>
          <li>They will be directed to the time logging page</li>
          <li>Workers authenticate and log their time</li>
        </ol>
      </div>
    </div>
  );
}
