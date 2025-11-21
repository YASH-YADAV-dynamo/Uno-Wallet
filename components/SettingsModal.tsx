'use client';

import { useState } from 'react';
import { useWallet } from '@/contexts/WalletContext';
import { clearStoredWallet, getStoredWallet, decryptWallet, encryptWallet, storeWallet } from '@/lib/wallet/utils';
import { X, Download, Upload, Trash2, Eye, EyeOff, Copy, CheckCircle, FileText } from 'lucide-react';

export default function SettingsModal({ onClose }: { onClose: () => void }) {
  const { wallet, lockWallet } = useWallet();
  const [showMnemonic, setShowMnemonic] = useState(false);
  const [showPrivateKey, setShowPrivateKey] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState('');

  const handleExportWallet = () => {
    if (!wallet) return;
    
    const data = {
      address: wallet.address,
      mnemonic: wallet.mnemonic,
      privateKey: wallet.privateKey,
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wallet-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteWallet = () => {
    if (!confirm('Are you sure you want to delete your wallet? This action cannot be undone!')) {
      return;
    }
    
    clearStoredWallet();
    lockWallet();
    onClose();
  };

  const handleChangePassword = () => {
    if (!password || password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    try {
      const stored = getStoredWallet();
      if (!stored || !wallet) {
        setError('No wallet found');
        return;
      }

      // Re-encrypt with new password
      const encrypted = encryptWallet(wallet, password);
      storeWallet(encrypted);
      setError('');
      setPassword('');
      alert('Password changed successfully!');
    } catch (err: any) {
      setError(err.message || 'Failed to change password');
    }
  };

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(''), 2000);
  };

  if (!wallet) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-slate-800/95 backdrop-blur-xl rounded-2xl md:rounded-3xl border border-purple-500/30 p-5 md:p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between mb-5 md:mb-6">
          <h2 className="text-xl md:text-2xl font-bold text-white">Settings</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-700 rounded-xl transition-colors"
          >
            <X className="w-5 h-5 text-purple-400" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Wallet Info */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">Wallet Information</h3>
            <div className="bg-slate-900/50 rounded-xl p-4 border border-purple-500/30 space-y-3">
              <div>
                <label className="text-purple-300 text-sm">Address</label>
                <div className="flex items-center space-x-2 mt-1">
                  <code className="text-white text-sm flex-1 break-all">{wallet.address}</code>
                  <button
                    onClick={() => copyToClipboard(wallet.address, 'address')}
                    className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
                  >
                    {copied === 'address' ? (
                      <CheckCircle className="w-4 h-4 text-green-400" />
                    ) : (
                      <Copy className="w-4 h-4 text-purple-400" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Recovery Phrase */}
          {wallet.mnemonic && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Recovery Phrase</h3>
              <div className="bg-slate-900/50 rounded-xl p-4 border border-purple-500/30">
                {!showMnemonic ? (
                  <button
                    onClick={() => setShowMnemonic(true)}
                    className="w-full flex items-center justify-center space-x-2 bg-slate-700/50 hover:bg-slate-700 text-white py-3 px-6 rounded-xl transition-all duration-200"
                  >
                    <Eye className="w-5 h-5" />
                    <span>Show Recovery Phrase</span>
                  </button>
                ) : (
                  <div className="space-y-3">
                    <div className="grid grid-cols-3 gap-2">
                      {wallet.mnemonic.split(' ').map((word, i) => (
                        <div key={i} className="bg-slate-800/50 rounded-lg p-2 text-center">
                          <span className="text-xs text-purple-400">{i + 1}</span>
                          <p className="text-white font-medium text-sm">{word}</p>
                        </div>
                      ))}
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => {
                          const content = `Tanki Wallet - Recovery Phrase Backup\n\n` +
                            `IMPORTANT: Keep this file secure and private!\n` +
                            `Never share your recovery phrase with anyone.\n\n` +
                            `Recovery Phrase:\n${wallet.mnemonic}\n\n` +
                            `Date: ${new Date().toLocaleString()}\n\n` +
                            `Instructions:\n` +
                            `1. Store this file in a secure location\n` +
                            `2. Never store it online or in cloud storage\n` +
                            `3. Consider printing it and storing it physically\n` +
                            `4. If you lose this phrase, you will lose access to your wallet permanently`;
                          
                          const blob = new Blob([content], { type: 'text/plain' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `tanki-wallet-recovery-phrase-${Date.now()}.txt`;
                          document.body.appendChild(a);
                          a.click();
                          document.body.removeChild(a);
                          URL.revokeObjectURL(url);
                        }}
                        className="flex-1 flex items-center justify-center space-x-2 bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-xl transition-all duration-200"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download</span>
                      </button>
                      <button
                        onClick={() => copyToClipboard(wallet.mnemonic, 'mnemonic')}
                        className="flex-1 flex items-center justify-center space-x-2 bg-slate-700/50 hover:bg-slate-700 text-white py-2 px-4 rounded-xl border border-purple-500/30 transition-all duration-200"
                      >
                        {copied === 'mnemonic' ? (
                          <>
                            <CheckCircle className="w-4 h-4" />
                            <span>Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Private Key */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">Private Key</h3>
            <div className="bg-slate-900/50 rounded-xl p-4 border border-blue-500/30">
              {!showPrivateKey ? (
                <button
                  onClick={() => setShowPrivateKey(true)}
                  className="w-full flex items-center justify-center space-x-2 bg-slate-700/50 hover:bg-slate-700 text-white py-3 px-6 rounded-xl transition-all duration-200"
                >
                  <Eye className="w-5 h-5" />
                  <span>Show Private Key</span>
                </button>
              ) : (
                <div className="space-y-3">
                  <div className="bg-slate-800/50 rounded-lg p-3">
                    <code className="text-white text-sm break-all">{wallet.privateKey}</code>
                  </div>
                  <button
                    onClick={() => copyToClipboard(wallet.privateKey, 'privateKey')}
                    className="w-full flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-xl transition-all duration-200"
                  >
                    {copied === 'privateKey' ? (
                      <>
                        <CheckCircle className="w-4 h-4" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copy Private Key</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Export Wallet */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">Backup & Export</h3>
            <button
              onClick={handleExportWallet}
              className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200"
            >
              <Download className="w-5 h-5" />
              <span>Export Wallet Backup</span>
            </button>
          </div>

          {/* Change Password */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">Change Password</h3>
            <div className="space-y-3">
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                placeholder="New password (min 8 characters)"
                className="w-full bg-slate-900/50 border border-purple-500/30 rounded-xl p-3 text-white placeholder-purple-400/50 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/50"
              />
              {error && (
                <p className="text-red-400 text-sm">{error}</p>
              )}
              <button
                onClick={handleChangePassword}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200"
              >
                Change Password
              </button>
            </div>
          </div>

          {/* Delete Wallet */}
          <div>
            <h3 className="text-lg font-semibold text-red-400 mb-4">Danger Zone</h3>
            <button
              onClick={handleDeleteWallet}
              className="w-full flex items-center justify-center space-x-2 bg-red-600/20 hover:bg-red-600/30 border border-red-500/50 text-red-400 font-semibold py-3 px-6 rounded-xl transition-all duration-200"
            >
              <Trash2 className="w-5 h-5" />
              <span>Delete Wallet</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

