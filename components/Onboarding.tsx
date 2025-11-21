'use client';

import { useState } from 'react';
import { generateWallet, importWalletFromMnemonic, importWalletFromPrivateKey, encryptWallet, storeWallet, hasStoredWallet } from '@/lib/wallet/utils';
import { Wallet, Download } from 'lucide-react';

type Step = 'welcome' | 'create' | 'import' | 'import-mnemonic' | 'import-private' | 'backup' | 'password';

export default function Onboarding({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState<Step>(hasStoredWallet() ? 'welcome' : 'welcome');
  const [mnemonic, setMnemonic] = useState('');
  const [privateKey, setPrivateKey] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [showMnemonic, setShowMnemonic] = useState(false);
  const [backupConfirmed, setBackupConfirmed] = useState(false);

  const handleCreateWallet = () => {
    const wallet = generateWallet();
    setMnemonic(wallet.mnemonic);
    setStep('backup');
  };

  const handleImportMnemonic = () => {
    try {
      const wallet = importWalletFromMnemonic(mnemonic.trim());
      setMnemonic(wallet.mnemonic);
      setStep('password');
    } catch (err: any) {
      setError(err.message || 'Invalid mnemonic phrase');
    }
  };

  const handleImportPrivateKey = () => {
    try {
      const wallet = importWalletFromPrivateKey(privateKey.trim());
      setMnemonic(''); // No mnemonic for private key import
      setStep('password');
    } catch (err: any) {
      setError(err.message || 'Invalid private key');
    }
  };

  const handleSetPassword = () => {
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    try {
      let wallet: any;
      if (mnemonic) {
        wallet = importWalletFromMnemonic(mnemonic);
      } else if (privateKey) {
        wallet = importWalletFromPrivateKey(privateKey);
      } else {
        setError('No wallet data found');
        return;
      }

      const encrypted = encryptWallet(wallet, password);
      storeWallet(encrypted);
      onComplete();
    } catch (err: any) {
      setError(err.message || 'Failed to create wallet');
    }
  };

  if (step === 'welcome') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 p-4">
        <div className="max-w-md w-full bg-slate-800/60 backdrop-blur-xl rounded-2xl md:rounded-3xl border border-purple-500/20 p-6 md:p-8 shadow-2xl shadow-purple-900/20">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-violet-500 mb-4 shadow-lg shadow-purple-500/50">
              <Wallet className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">Tanki Wallet</h1>
            <p className="text-purple-300">Your non-custodial crypto wallet</p>
          </div>

          {hasStoredWallet() ? (
            <div className="space-y-4">
              <button
                onClick={() => onComplete()}
                className="w-full bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 shadow-lg shadow-purple-500/30"
              >
                Unlock Existing Wallet
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <button
                onClick={() => setStep('create')}
                className="w-full bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 shadow-lg shadow-purple-500/30"
              >
                Create New Wallet
              </button>
              <button
                onClick={() => setStep('import')}
                className="w-full bg-slate-700/50 hover:bg-slate-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 border border-purple-500/30"
              >
                Import Wallet
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (step === 'create') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 p-4">
        <div className="max-w-md w-full bg-slate-800/60 backdrop-blur-xl rounded-2xl md:rounded-3xl border border-purple-500/20 p-6 md:p-8 shadow-2xl shadow-purple-900/20">
          <h2 className="text-2xl font-bold text-white mb-4">Create New Wallet</h2>
            <p className="text-purple-300 mb-6">
            We'll generate a secure wallet for you. Make sure to backup your recovery phrase!
          </p>
          <div className="space-y-4">
            <button
              onClick={handleCreateWallet}
              className="w-full bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 shadow-lg shadow-purple-500/30 active:scale-95"
            >
              Generate Wallet
            </button>
            <button
              onClick={() => setStep('welcome')}
              className="w-full bg-slate-700/50 hover:bg-slate-700 text-white py-3 px-6 rounded-xl transition-all duration-200"
            >
              Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'import') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 p-4">
        <div className="max-w-md w-full bg-slate-800/60 backdrop-blur-xl rounded-2xl md:rounded-3xl border border-purple-500/20 p-6 md:p-8 shadow-2xl shadow-purple-900/20">
          <h2 className="text-2xl font-bold text-white mb-4">Import Wallet</h2>
          <div className="space-y-4">
            <button
              onClick={() => setStep('import-mnemonic')}
              className="w-full bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 shadow-lg shadow-purple-500/30 active:scale-95"
            >
              Import with Recovery Phrase
            </button>
            <button
              onClick={() => setStep('import-private')}
              className="w-full bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 shadow-lg shadow-purple-500/30 active:scale-95"
            >
              Import with Private Key
            </button>
            <button
              onClick={() => setStep('welcome')}
              className="w-full bg-slate-700/50 hover:bg-slate-700 text-white py-3 px-6 rounded-xl transition-all duration-200"
            >
              Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'import-mnemonic') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 p-4">
        <div className="max-w-md w-full bg-slate-800/60 backdrop-blur-xl rounded-2xl md:rounded-3xl border border-purple-500/20 p-6 md:p-8 shadow-2xl shadow-purple-900/20">
          <h2 className="text-2xl font-bold text-white mb-4">Import Recovery Phrase</h2>
            <p className="text-purple-300 mb-4 text-sm">
            Enter your 12 or 24 word recovery phrase
          </p>
          <textarea
            value={mnemonic}
            onChange={(e) => {
              setMnemonic(e.target.value);
              setError('');
            }}
            placeholder="word1 word2 word3..."
            className="w-full bg-slate-900/50 border border-purple-500/30 rounded-xl p-4 text-white placeholder-purple-400/50 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/50 mb-4 min-h-[120px]"
          />
          {error && <p className="text-red-400 text-sm mb-4">{error}</p>}
          <div className="space-y-4">
            <button
              onClick={handleImportMnemonic}
              className="w-full bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 shadow-lg shadow-purple-500/30 active:scale-95"
            >
              Import
            </button>
            <button
              onClick={() => {
                setStep('import');
                setMnemonic('');
                setError('');
              }}
              className="w-full bg-slate-700/50 hover:bg-slate-700 text-white py-3 px-6 rounded-xl transition-all duration-200"
            >
              Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'import-private') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 p-4">
        <div className="max-w-md w-full bg-slate-800/60 backdrop-blur-xl rounded-2xl md:rounded-3xl border border-purple-500/20 p-6 md:p-8 shadow-2xl shadow-purple-900/20">
          <h2 className="text-2xl font-bold text-white mb-4">Import Private Key</h2>
            <p className="text-purple-300 mb-4 text-sm">
            Enter your private key (keep it secure!)
          </p>
          <textarea
            value={privateKey}
            onChange={(e) => {
              setPrivateKey(e.target.value);
              setError('');
            }}
            placeholder="0x..."
            className="w-full bg-slate-900/50 border border-purple-500/30 rounded-xl p-4 text-white placeholder-purple-400/50 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/50 mb-4 min-h-[120px] font-mono text-sm"
          />
          {error && <p className="text-red-400 text-sm mb-4">{error}</p>}
          <div className="space-y-4">
            <button
              onClick={handleImportPrivateKey}
              className="w-full bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 shadow-lg shadow-purple-500/30 active:scale-95"
            >
              Import
            </button>
            <button
              onClick={() => {
                setStep('import');
                setPrivateKey('');
                setError('');
              }}
              className="w-full bg-slate-700/50 hover:bg-slate-700 text-white py-3 px-6 rounded-xl transition-all duration-200"
            >
              Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'backup') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 p-4">
        <div className="max-w-md w-full bg-slate-800/60 backdrop-blur-xl rounded-2xl md:rounded-3xl border border-purple-500/20 p-6 md:p-8 shadow-2xl shadow-purple-900/20">
          <h2 className="text-2xl font-bold text-white mb-4">Backup Recovery Phrase</h2>
          <p className="text-red-400 mb-4 text-sm font-semibold">
            ⚠️ Write down these words in order. Never share them with anyone!
          </p>
          
          {!showMnemonic ? (
            <button
              onClick={() => setShowMnemonic(true)}
              className="w-full bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 mb-4"
            >
              Reveal Recovery Phrase
            </button>
          ) : (
            <>
              <div className="bg-slate-900/50 border border-purple-500/30 rounded-xl p-6 mb-4">
                <div className="grid grid-cols-3 gap-3">
                  {mnemonic.split(' ').map((word, i) => (
                    <div key={i} className="bg-slate-800/50 rounded-lg p-2 text-center">
                      <span className="text-xs text-purple-400">{i + 1}</span>
                      <p className="text-white font-medium text-sm">{word}</p>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Download Button */}
              <button
                onClick={() => {
                  const content = `Tanki Wallet - Recovery Phrase Backup\n\n` +
                    `IMPORTANT: Keep this file secure and private!\n` +
                    `Never share your recovery phrase with anyone.\n\n` +
                    `Recovery Phrase:\n${mnemonic}\n\n` +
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
                className="w-full flex items-center justify-center space-x-2 bg-slate-700/50 hover:bg-slate-700 text-white font-semibold py-3 px-6 rounded-xl border border-purple-500/30 transition-all duration-200 mb-4"
              >
                <Download className="w-5 h-5" />
                <span>Download Recovery Phrase</span>
              </button>
            </>
          )}

          <label className="flex items-center space-x-2 mb-4 cursor-pointer">
            <input
              type="checkbox"
              checked={backupConfirmed}
              onChange={(e) => setBackupConfirmed(e.target.checked)}
              className="w-5 h-5 rounded border-purple-500 text-purple-600 focus:ring-purple-500"
            />
            <span className="text-purple-300 text-sm">
              I have securely backed up my recovery phrase
            </span>
          </label>

          <button
            onClick={() => setStep('password')}
            disabled={!backupConfirmed || !showMnemonic}
            className="w-full bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 disabled:from-slate-700 disabled:to-slate-700 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200"
          >
            Continue
          </button>
        </div>
      </div>
    );
  }

  if (step === 'password') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 p-4">
        <div className="max-w-md w-full bg-slate-800/60 backdrop-blur-xl rounded-2xl md:rounded-3xl border border-purple-500/20 p-6 md:p-8 shadow-2xl shadow-purple-900/20">
          <h2 className="text-2xl font-bold text-white mb-4">Set Password</h2>
            <p className="text-purple-300 mb-6 text-sm">
            This password encrypts your wallet locally. You'll need it to unlock your wallet.
          </p>
          
          <div className="space-y-4 mb-4">
            <div>
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                placeholder="Password (min 8 characters)"
                className="w-full bg-slate-900/50 border border-purple-500/30 rounded-xl p-4 text-white placeholder-purple-400/50 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/50"
              />
            </div>
            <div>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setError('');
                }}
                placeholder="Confirm Password"
                className="w-full bg-slate-900/50 border border-purple-500/30 rounded-xl p-4 text-white placeholder-purple-400/50 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/50"
              />
            </div>
          </div>

          {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

          <button
            onClick={handleSetPassword}
            className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200"
          >
            Create Wallet
          </button>
        </div>
      </div>
    );
  }

  return null;
}

