'use client';

import { useState } from 'react';
import { useWallet } from '@/contexts/WalletContext';
import { isValidAddress } from '@/lib/wallet/utils';
import { TransactionService, TransactionRequest } from '@/lib/wallet/transactionService';
import TransactionConfirmation from './TransactionConfirmation';
import { X, Send, AlertCircle, ArrowRight } from 'lucide-react';

export default function SendModal({ onClose }: { onClose: () => void }) {
  const { wallet, currentNetwork, refreshBalance, refreshTransactions, balance } = useWallet();
  const [to, setTo] = useState('');
  const [amount, setAmount] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [txRequest, setTxRequest] = useState<TransactionRequest | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleNext = () => {
    if (!wallet) return;

    setError('');
    setSuccess('');

    if (!to || !isValidAddress(to)) {
      setError('Invalid recipient address');
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      setError('Invalid amount');
      return;
    }

    // Check if amount exceeds balance
    if (parseFloat(amount) > parseFloat(balance || '0')) {
      setError('Amount exceeds your balance');
      return;
    }

    // Prepare transaction request
    const request: TransactionRequest = {
      to: to.trim(),
      value: amount,
    };

    setTxRequest(request);
    setShowConfirmation(true);
  };

  const handleConfirm = async () => {
    if (!wallet || !txRequest) return;

    try {
      setIsLoading(true);
      setError('');

      // Use modular transaction service
      const txService = new TransactionService(currentNetwork, wallet.privateKey);
      
      // Send transaction (this will sign and broadcast)
      const txResult = await txService.sendTransaction(txRequest);

      setSuccess(`Transaction sent! Hash: ${txResult.hash}`);
      
      // Wait for 1 confirmation
      const confirmed = await txService.waitForConfirmation(txResult.hash, 1);
      
      if (confirmed.status === 'confirmed') {
        setSuccess(`Transaction confirmed! Block: ${confirmed.blockNumber}`);
      } else {
        setError('Transaction failed');
        setIsLoading(false);
        return;
      }
      
      // Refresh balance and transactions
      setTimeout(() => {
        refreshBalance();
        refreshTransactions();
      }, 1000);

      // Close modal after 2 seconds
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (err: any) {
      console.error('Send error:', err);
      // Provide more helpful error messages
      if (err.message?.includes('insufficient funds')) {
        setError('Insufficient balance for this transaction');
      } else if (err.message?.includes('network')) {
        setError(`Network error: ${err.message}`);
      } else {
        setError(err.message || 'Failed to send transaction. Please check your balance and network connection.');
      }
      setIsLoading(false);
    }
  };

  const handleCancelConfirmation = () => {
    setShowConfirmation(false);
    setTxRequest(null);
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-black/80 backdrop-blur-xl rounded-3xl p-5 md:p-6 max-w-md w-full shadow-2xl max-h-[90vh] overflow-y-auto" style={{border: '2px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed, #00d4ff) 1', borderRadius: '1.5rem'}}>
        <div className="flex items-center justify-between mb-5 md:mb-6">
          <h2 className="text-xl md:text-2xl font-bold text-white" style={{fontFamily: 'var(--font-space-grotesk)'}}>Send {currentNetwork.currencySymbol}</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-700/50 rounded-xl transition-all duration-300 ease-out hover:scale-105 active:scale-95 will-change-transform"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-purple-400" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-purple-300 text-sm font-medium mb-2">
              Recipient Address
            </label>
            <input
              type="text"
              value={to}
              onChange={(e) => {
                setTo(e.target.value);
                setError('');
              }}
              placeholder="0x..."
              className="w-full bg-black/60 rounded-2xl p-3 md:p-4 text-white placeholder-cyan-400/50 focus:outline-none font-mono text-xs md:text-sm transition-all duration-200"
              style={{border: '1px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed) 1', borderRadius: '1rem'}}
            />
          </div>

          <div>
            <label className="block text-purple-300 text-sm font-medium mb-2">
              Amount ({currentNetwork.currencySymbol})
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setError('');
              }}
              placeholder="0.0"
              step="0.0001"
              min="0"
              className="w-full bg-black/60 rounded-2xl p-3 md:p-4 text-white placeholder-cyan-400/50 focus:outline-none transition-all duration-200"
              style={{border: '1px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed) 1', borderRadius: '1rem'}}
            />
          </div>

          {error && (
            <div className="bg-red-500/20 border border-red-500/50 rounded-xl p-3 flex items-start space-x-2">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {success && (
            <div className="bg-green-500/20 border border-green-500/50 rounded-xl p-3">
              <p className="text-green-400 text-sm">{success}</p>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <button
              onClick={onClose}
              className="flex-1 bg-slate-700/60 hover:bg-slate-700/80 text-white font-semibold py-2.5 md:py-3 px-6 rounded-xl transition-all duration-300 ease-out hover:scale-105 active:scale-95 will-change-transform"
            >
              Cancel
            </button>
            <button
              onClick={handleNext}
              disabled={isLoading || !to || !amount}
              className="flex-1 flex items-center justify-center space-x-2 bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 text-white font-semibold py-2.5 md:py-3 px-6 rounded-xl transition-all duration-300 ease-out hover:scale-105 active:scale-95 shadow-lg shadow-purple-500/30 will-change-transform"
            >
              <span>Review & Sign</span>
              <ArrowRight className="w-4 h-4 md:w-5 md:h-5" />
            </button>
          </div>
        </div>
      </div>

      {showConfirmation && txRequest && wallet && (
        <TransactionConfirmation
          request={txRequest}
          network={currentNetwork}
          fromAddress={wallet.address}
          balance={balance}
          onConfirm={handleConfirm}
          onCancel={handleCancelConfirmation}
        />
      )}
    </div>
  );
}

