'use client';

import { useState, useEffect } from 'react';
import { useWallet } from '@/contexts/WalletContext';
import { formatAddress, formatAddress as formatAddr } from '@/lib/wallet/utils';
import { Copy, LogOut, Send, Download, Settings, RefreshCw, ChevronDown, Wallet, Network, Eye, EyeOff, TrendingUp, Home, Coins } from 'lucide-react';
import SendModal from './SendModal';
import ReceiveModal from './ReceiveModal';
import NetworkSelector from './NetworkSelector';
import SettingsModal from './SettingsModal';
import TransactionHistory from './TransactionHistory';
import TrendingTokens from './TrendingTokens';
import TokenFactoryModal from './TokenFactoryModal';
import MyTokensAssets from './MyTokensAssets';

export default function Dashboard() {
  const { wallet, lockWallet, balance, currentNetwork, refreshBalance, isLoading } = useWallet();
  const [showSend, setShowSend] = useState(false);
  const [showReceive, setShowReceive] = useState(false);
  const [showNetwork, setShowNetwork] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showTrending, setShowTrending] = useState(false);
  const [showTokenFactory, setShowTokenFactory] = useState(false);
  const [showBalance, setShowBalance] = useState(true);
  const [copied, setCopied] = useState(false);

  const copyAddress = () => {
    if (wallet) {
      navigator.clipboard.writeText(wallet.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!wallet) return null;

  return (
    <div className="min-h-screen relative">
      {/* Space-themed animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-black via-[#0a0e1a] via-[#1a1f3a] to-[#2d1b4e]"></div>
        <div className="absolute top-20 right-10 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl animate-pulse" style={{background: 'radial-gradient(circle, rgba(124, 58, 237, 0.2) 0%, rgba(124, 58, 237, 0.1) 50%, transparent 100%)'}}></div>
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl animate-pulse delay-1000" style={{background: 'radial-gradient(circle, rgba(0, 212, 255, 0.2) 0%, rgba(0, 212, 255, 0.1) 50%, transparent 100%)'}}></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-3xl" style={{background: 'radial-gradient(circle, rgba(124, 58, 237, 0.1) 0%, transparent 70%)'}}></div>
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(2px 2px at 20% 30%, white, transparent),
                           radial-gradient(2px 2px at 60% 70%, rgba(255,255,255,0.8), transparent),
                           radial-gradient(1px 1px at 50% 50%, white, transparent),
                           radial-gradient(1px 1px at 80% 10%, rgba(255,255,255,0.6), transparent),
                           radial-gradient(2px 2px at 90% 40%, rgba(255,255,255,0.4), transparent),
                           radial-gradient(1px 1px at 33% 60%, white, transparent),
                           radial-gradient(1px 1px at 66% 20%, rgba(255,255,255,0.8), transparent)`,
          backgroundSize: '100% 100%',
          backgroundRepeat: 'no-repeat'
        }}></div>
      </div>

      {/* Header */}
      <header className="relative bg-gradient-to-r from-black/80 via-[#1a1f3a]/80 to-black/80 backdrop-blur-xl border-b border-cyan-500/30 sticky top-0 z-40 shadow-lg shadow-cyan-500/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20">
            <div className="flex items-center space-x-3 md:space-x-4">
              <div className="flex items-center space-x-2 md:space-x-3">
                <div className="p-2 bg-gradient-to-br from-cyan-600 via-purple-600 to-violet-600 rounded-xl shadow-lg shadow-cyan-500/40">
                  <Wallet className="w-5 h-5 md:w-6 md:h-6 text-white" />
                </div>
                <span className="text-lg md:text-xl lg:text-2xl font-bold bg-gradient-to-r from-cyan-200 via-purple-200 to-violet-200 bg-clip-text text-transparent" style={{fontFamily: 'var(--font-space-grotesk)'}}>
                  Tanki Wallet
                </span>
              </div>
            </div>
            <div className="flex items-center space-x-2 md:space-x-4">
              <button
                onClick={() => setShowNetwork(true)}
                className="flex items-center space-x-1.5 md:space-x-2 bg-[#1a1f3a]/60 hover:bg-[#1a1f3a]/80 px-3 md:px-4 py-2 rounded-xl transition-all duration-200 active:scale-95"
                style={{border: '1px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed) 1', borderRadius: '0.75rem'}}
              >
                <Network className="w-4 h-4 text-cyan-400" />
                <span className="text-white text-xs md:text-sm font-medium hidden sm:inline">{currentNetwork.name}</span>
                <ChevronDown className="w-3 h-3 md:w-4 md:h-4 text-cyan-400" />
              </button>
              <button
                onClick={() => setShowSettings(true)}
                className="p-2 md:p-2.5 bg-[#1a1f3a]/60 hover:bg-[#1a1f3a]/80 rounded-xl transition-all duration-200 active:scale-95"
                style={{border: '1px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed) 1', borderRadius: '0.75rem'}}
                aria-label="Settings"
              >
                <Settings className="w-4 h-4 md:w-5 md:h-5 text-cyan-400" />
              </button>
              <button
                onClick={lockWallet}
                className="p-2 md:p-2.5 bg-[#1a1f3a]/60 hover:bg-[#1a1f3a]/80 rounded-xl transition-all duration-200 active:scale-95"
                style={{border: '1px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed) 1', borderRadius: '0.75rem'}}
                aria-label="Lock Wallet"
              >
                <LogOut className="w-4 h-4 md:w-5 md:h-5 text-cyan-400" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 min-h-[calc(100vh-4rem)] flex flex-col">
        <div className="flex-1 max-w-7xl mx-auto w-full px-3 sm:px-4 md:px-6 lg:px-8 py-4 md:py-6 lg:py-8 pb-24 md:pb-8 flex flex-col">
          {/* Balance Card */}
          <div className="bg-black/60 backdrop-blur-xl rounded-3xl p-5 sm:p-6 md:p-8 lg:p-10 mb-4 md:mb-6 shadow-2xl shadow-cyan-500/20 hover:shadow-cyan-500/30 transition-all duration-300" style={{border: '2px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed, #00d4ff) 1', borderRadius: '1.5rem'}}>
          <div className="text-center">
            <p className="text-cyan-300/90 mb-3 md:mb-4 text-sm md:text-base font-medium">Total Balance</p>
            <div className="flex items-center justify-center space-x-2 md:space-x-3 mb-4 md:mb-6">
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold bg-gradient-to-r from-cyan-200 via-purple-200 to-violet-200 bg-clip-text text-transparent drop-shadow-[0_0_15px_rgba(0,212,255,0.5)]" style={{fontFamily: 'var(--font-space-grotesk)'}}>
                {showBalance ? (isNaN(parseFloat(balance)) ? '0.0000' : parseFloat(balance).toFixed(4)) : '••••••'}
              </h1>
              <button
                onClick={() => setShowBalance(!showBalance)}
                className="text-cyan-400 hover:text-cyan-300 transition-colors p-1 hover:bg-cyan-500/10 rounded-lg"
                aria-label={showBalance ? 'Hide balance' : 'Show balance'}
              >
                {showBalance ? <EyeOff className="w-5 h-5 md:w-6 md:h-6" /> : <Eye className="w-5 h-5 md:w-6 md:h-6" />}
              </button>
            </div>
            <p className="text-cyan-400 font-semibold mb-6 md:mb-8 text-base md:text-lg">{currentNetwork.currencySymbol}</p>
            
            <div className="flex items-center justify-center mb-6 md:mb-8">
              <button
                onClick={() => setShowTokenFactory(true)}
                className="flex items-center justify-center space-x-3 bg-gradient-to-r from-cyan-600 via-purple-600 to-violet-600 hover:from-cyan-700 hover:via-purple-700 hover:to-violet-700 text-white font-bold px-8 md:px-10 py-4 md:py-5 rounded-2xl transition-all duration-300 ease-out shadow-2xl shadow-cyan-500/50 hover:shadow-cyan-500/70 hover:scale-105 active:scale-95 text-base md:text-lg will-change-transform"
              >
                <Coins className="w-6 h-6 md:w-7 md:h-7" />
                <span>Create Custom Token</span>
              </button>
            </div>
            
            <div className="flex items-center justify-center space-x-2 md:space-x-3 mb-6 md:mb-8 flex-wrap gap-2">
              <div className="bg-black/60 rounded-xl px-3 md:px-4 py-2 md:py-2.5 max-w-full" style={{border: '1px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed) 1', borderRadius: '0.75rem'}}>
                <code className="text-cyan-300 text-xs sm:text-sm md:text-base break-all font-mono">{formatAddr(wallet.address)}</code>
              </div>
              <button
                onClick={copyAddress}
                className="p-2 md:p-2.5 bg-[#1a1f3a]/60 hover:bg-[#1a1f3a]/80 rounded-xl border border-cyan-500/40 transition-all duration-200 hover:border-cyan-500/60 active:scale-95"
                aria-label="Copy address"
              >
                {copied ? (
                  <span className="text-green-400 text-xs md:text-sm font-medium">Copied!</span>
                ) : (
                  <Copy className="w-4 h-4 md:w-5 md:h-5 text-cyan-400" />
                )}
              </button>
            </div>

            <div className="hidden md:flex items-center justify-center gap-3 flex-wrap">
              <button
                onClick={() => setShowSend(true)}
                className="flex items-center justify-center space-x-2 bg-gradient-to-r from-cyan-600 via-purple-600 to-violet-600 hover:from-cyan-700 hover:via-purple-700 hover:to-violet-700 text-white font-semibold px-5 md:px-6 py-2.5 md:py-3 rounded-xl transition-all duration-300 ease-out shadow-lg shadow-cyan-500/40 hover:shadow-cyan-500/60 hover:scale-105 active:scale-95 text-sm md:text-base min-w-[100px] will-change-transform"
              >
                <Send className="w-4 h-4 md:w-5 md:h-5" />
                <span>Send</span>
              </button>
              <button
                onClick={() => setShowReceive(true)}
                className="flex items-center justify-center space-x-2 bg-[#1a1f3a]/60 hover:bg-[#1a1f3a]/80 text-white font-semibold px-5 md:px-6 py-2.5 md:py-3 rounded-xl transition-all duration-300 ease-out hover:scale-105 active:scale-95 text-sm md:text-base min-w-[100px] will-change-transform"
                style={{border: '1px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed) 1', borderRadius: '0.75rem'}}
              >
                <Download className="w-4 h-4 md:w-5 md:h-5" />
                <span>Receive</span>
              </button>
              <button
                onClick={() => setShowTrending(true)}
                className="flex items-center justify-center space-x-2 bg-[#1a1f3a]/60 hover:bg-[#1a1f3a]/80 text-white font-semibold px-5 md:px-6 py-2.5 md:py-3 rounded-xl transition-all duration-300 ease-out hover:scale-105 active:scale-95 text-sm md:text-base min-w-[100px] will-change-transform"
                style={{border: '1px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed) 1', borderRadius: '0.75rem'}}
              >
                <TrendingUp className="w-4 h-4 md:w-5 md:h-5" />
                <span>Trending</span>
              </button>
              <button
                onClick={refreshBalance}
                disabled={isLoading}
                className="p-2.5 md:p-3 bg-[#1a1f3a]/60 hover:bg-[#1a1f3a]/80 rounded-xl transition-all duration-300 ease-out hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 will-change-transform"
                style={{border: '1px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed) 1', borderRadius: '0.75rem'}}
                aria-label="Refresh balance"
              >
                <RefreshCw className={`w-4 h-4 md:w-5 md:h-5 text-cyan-400 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>
        </div>

          <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
            <div className="flex-1 min-h-0">
              <TransactionHistory />
            </div>
            <div className="flex-1 min-h-0">
              <div className="bg-black/60 backdrop-blur-xl rounded-2xl md:rounded-3xl p-4 sm:p-5 md:p-6 lg:p-8 shadow-2xl shadow-cyan-500/20 flex-1 flex flex-col min-h-0 h-full" style={{border: '2px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed, #00d4ff) 1', borderRadius: '1.5rem'}}>
                <div className="flex items-center justify-between mb-4 md:mb-5 flex-wrap gap-3">
                  <h2 className="text-xl md:text-2xl font-bold text-white" style={{fontFamily: 'var(--font-space-grotesk)'}}>My Tokens & Assets</h2>
                </div>
                <MyTokensAssets />
              </div>
            </div>
          </div>
        </div>
      </main>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-black/95 backdrop-blur-xl shadow-2xl shadow-cyan-500/20 safe-area-bottom" style={{borderTop: '2px solid', borderImage: 'linear-gradient(90deg, #00d4ff, #7c3aed, #00d4ff) 1'}}>
        <div className="max-w-7xl mx-auto px-2 py-2 safe-area-bottom">
          <div className="flex items-center justify-around">
            <button
              onClick={() => setShowSend(true)}
              className="flex flex-col items-center justify-center space-y-1 px-4 py-2 rounded-xl transition-all duration-200 active:scale-95 flex-1 max-w-[80px]"
            >
              <div className="p-2.5 bg-gradient-to-r from-cyan-600 via-purple-600 to-violet-600 rounded-xl shadow-lg shadow-cyan-500/40">
                <Send className="w-5 h-5 text-white" />
              </div>
              <span className="text-xs text-cyan-300 font-medium">Send</span>
            </button>

            <button
              onClick={() => setShowReceive(true)}
              className="flex flex-col items-center justify-center space-y-1 px-4 py-2 rounded-xl transition-all duration-200 active:scale-95 flex-1 max-w-[80px]"
            >
              <div className="p-2.5 bg-[#1a1f3a]/60 border border-cyan-500/40 rounded-xl">
                <Download className="w-5 h-5 text-cyan-400" />
              </div>
              <span className="text-xs text-cyan-300 font-medium">Receive</span>
            </button>

            <button
              onClick={refreshBalance}
              disabled={isLoading}
              className="flex flex-col items-center justify-center space-y-1 px-4 py-2 rounded-xl transition-all duration-200 active:scale-95 flex-1 max-w-[80px] disabled:opacity-50"
            >
              <div className="p-2.5 bg-[#1a1f3a]/60 border border-cyan-500/40 rounded-xl">
                <RefreshCw className={`w-5 h-5 text-cyan-400 ${isLoading ? 'animate-spin' : ''}`} />
              </div>
              <span className="text-xs text-cyan-300 font-medium">Refresh</span>
            </button>

            <button
              onClick={() => setShowTrending(true)}
              className="flex flex-col items-center justify-center space-y-1 px-4 py-2 rounded-xl transition-all duration-200 active:scale-95 flex-1 max-w-[80px]"
            >
              <div className="p-2.5 bg-[#1a1f3a]/60 border border-cyan-500/40 rounded-xl">
                <TrendingUp className="w-5 h-5 text-cyan-400" />
              </div>
              <span className="text-xs text-cyan-300 font-medium">Trending</span>
            </button>

            <button
              onClick={() => setShowSettings(true)}
              className="flex flex-col items-center justify-center space-y-1 px-4 py-2 rounded-xl transition-all duration-200 active:scale-95 flex-1 max-w-[80px]"
            >
              <div className="p-2.5 bg-[#1a1f3a]/60 border border-cyan-500/40 rounded-xl">
                <Settings className="w-5 h-5 text-cyan-400" />
              </div>
              <span className="text-xs text-cyan-300 font-medium">Settings</span>
            </button>
          </div>
        </div>
      </nav>

      <div className="md:hidden h-20"></div>

      {showSend && <SendModal onClose={() => setShowSend(false)} />}
      {showReceive && <ReceiveModal onClose={() => setShowReceive(false)} />}
      {showNetwork && <NetworkSelector onClose={() => setShowNetwork(false)} />}
      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
      {showTrending && <TrendingTokens onClose={() => setShowTrending(false)} />}
      {showTokenFactory && <TokenFactoryModal onClose={() => setShowTokenFactory(false)} />}
    </div>
  );
}

