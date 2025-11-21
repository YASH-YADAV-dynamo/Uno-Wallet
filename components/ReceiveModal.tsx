'use client';

import { useState, useEffect } from 'react';
import { useWallet } from '@/contexts/WalletContext';
import { Copy, X, CheckCircle } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

export default function ReceiveModal({ onClose }: { onClose: () => void }) {
  const { wallet, currentNetwork } = useWallet();
  const [copied, setCopied] = useState(false);
  const [qrSize, setQrSize] = useState(192);

  useEffect(() => {
    const updateQrSize = () => {
      setQrSize(window.innerWidth < 640 ? 160 : 192);
    };
    updateQrSize();
    window.addEventListener('resize', updateQrSize);
    return () => window.removeEventListener('resize', updateQrSize);
  }, []);

  if (!wallet) return null;

  const copyAddress = () => {
    navigator.clipboard.writeText(wallet.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-black/80 backdrop-blur-xl rounded-3xl p-5 md:p-6 max-w-md w-full shadow-2xl max-h-[90vh] overflow-y-auto" style={{border: '2px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed, #00d4ff) 1', borderRadius: '1.5rem'}}>
        <div className="flex items-center justify-between mb-5 md:mb-6">
          <h2 className="text-xl md:text-2xl font-bold text-white" style={{fontFamily: 'var(--font-space-grotesk)'}}>Receive {currentNetwork.currencySymbol}</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-700/50 rounded-xl transition-all duration-200 active:scale-95"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-purple-400" />
          </button>
        </div>

        <div className="space-y-6">
          <div className="text-center">
            <p className="text-purple-300 mb-4">Send only {currentNetwork.currencySymbol} to this address</p>
            
            <div className="bg-white p-3 md:p-4 rounded-xl mb-4 md:mb-6 inline-block shadow-lg">
              <QRCodeSVG
                value={wallet.address}
                size={qrSize}
                level="H"
                includeMargin={true}
                fgColor="#000000"
                bgColor="#ffffff"
              />
            </div>

            <div className="bg-black/60 rounded-2xl p-3 md:p-4 mb-4 md:mb-6" style={{border: '1px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed) 1', borderRadius: '1rem'}}>
              <code className="text-cyan-300 text-xs md:text-sm break-all font-mono">{wallet.address}</code>
            </div>

            <button
              onClick={copyAddress}
              className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white font-semibold py-2.5 md:py-3 px-6 rounded-xl transition-all duration-300 ease-out hover:scale-105 active:scale-95 shadow-lg shadow-purple-500/30 will-change-transform"
            >
              {copied ? (
                <>
                  <CheckCircle className="w-5 h-5" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-5 h-5" />
                  <span>Copy Address</span>
                </>
              )}
            </button>
          </div>

          <div className="bg-yellow-500/20 border border-yellow-500/50 rounded-xl p-4">
            <p className="text-yellow-400 text-sm">
              ⚠️ Make sure you're sending to the correct network ({currentNetwork.name})
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

