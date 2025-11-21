'use client';

import { useState, useEffect } from 'react';
import { useWallet } from '@/contexts/WalletContext';
import { TokenFactoryService, TokenInfo } from '@/lib/services/tokenFactoryService';
import { addStoredToken } from '@/lib/wallet/tokenStorage';
import { X, Plus, Coins, Loader2, CheckCircle, AlertCircle, Copy } from 'lucide-react';
import { ethers } from 'ethers';

export default function TokenFactoryModal({ onClose }: { onClose: () => void }) {
  const { wallet, currentNetwork, balance, refreshBalance } = useWallet();
  const [activeTab, setActiveTab] = useState<'create' | 'my-tokens'>('create');
  const [creationFee, setCreationFee] = useState<string>('0');
  const [isLoadingFee, setIsLoadingFee] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [myTokens, setMyTokens] = useState<TokenInfo[]>([]);
  const [isLoadingTokens, setIsLoadingTokens] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    symbol: '',
    initialSupply: '',
  });

  useEffect(() => {
    if (wallet && currentNetwork) {
      loadCreationFee();
      if (activeTab === 'my-tokens') {
        loadMyTokens();
      }
    }
  }, [wallet, currentNetwork, activeTab]);

  const loadCreationFee = async () => {
    if (!wallet) return;
    try {
      setIsLoadingFee(true);
      const service = new TokenFactoryService(currentNetwork, wallet.privateKey);
      const fee = await service.getCreationFee();
      setCreationFee(fee);
    } catch (err: any) {
      console.error('Error loading creation fee:', err);
      setError('Failed to load creation fee');
    } finally {
      setIsLoadingFee(false);
    }
  };

  const loadMyTokens = async () => {
    if (!wallet) return;
    try {
      setIsLoadingTokens(true);
      const service = new TokenFactoryService(currentNetwork, wallet.privateKey);
      const tokenAddresses = await service.getUserTokens(wallet.address);
      
      const tokenInfos = await Promise.all(
        tokenAddresses.map(async (address) => {
          try {
            return await service.getTokenInfo(address, wallet.address);
          } catch {
            return null;
          }
        })
      );

      setMyTokens(tokenInfos.filter((t): t is TokenInfo => t !== null));
    } catch (err: any) {
      console.error('Error loading tokens:', err);
      setError('Failed to load your tokens');
    } finally {
      setIsLoadingTokens(false);
    }
  };

  const handleCreateToken = async () => {
    if (!wallet) return;

    if (!formData.name || !formData.symbol || !formData.initialSupply) {
      setError('Please fill in all fields');
      return;
    }

    if (parseFloat(formData.initialSupply) <= 0) {
      setError('Initial supply must be greater than 0');
      return;
    }

    const fee = parseFloat(creationFee);
    const userBalance = parseFloat(balance || '0');
    if (userBalance < fee) {
      setError(`Insufficient balance. Creation fee: ${fee} ${currentNetwork.currencySymbol}`);
      return;
    }

    try {
      setIsCreating(true);
      setError('');
      setSuccess('');

      const service = new TokenFactoryService(currentNetwork, wallet.privateKey);
      const tokenAddress = await service.createToken(
        formData.name,
        formData.symbol,
        formData.initialSupply
      );

      const tokenInfo = await service.getTokenInfo(tokenAddress, wallet.address);
      
      addStoredToken({
        address: tokenAddress,
        name: tokenInfo.name,
        symbol: tokenInfo.symbol,
        decimals: tokenInfo.decimals,
        chainId: currentNetwork.chainId,
        createdAt: Date.now(),
      });

      setSuccess(`Token created and imported successfully! Address: ${tokenAddress}`);
      
      setTimeout(() => {
        refreshBalance();
        loadMyTokens();
        setFormData({ name: '', symbol: '', initialSupply: '' });
        setActiveTab('my-tokens');
      }, 2000);
    } catch (err: any) {
      console.error('Error creating token:', err);
      setError(err.message || 'Failed to create token');
    } finally {
      setIsCreating(false);
    }
  };

  const copyAddress = (address: string) => {
    navigator.clipboard.writeText(address);
  };

  if (!wallet) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-black/80 backdrop-blur-xl rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-hidden shadow-2xl shadow-cyan-500/20 flex flex-col" style={{border: '2px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed, #00d4ff) 1', borderRadius: '1.5rem'}}>
        <div className="flex items-center justify-between p-6 border-b" style={{borderBottom: '1px solid', borderImage: 'linear-gradient(90deg, transparent, #00d4ff, transparent) 1'}}>
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-r from-cyan-600 to-purple-600 rounded-xl">
              <Coins className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-white" style={{fontFamily: 'var(--font-space-grotesk)'}}>Token Factory</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2.5 hover:bg-slate-800/50 rounded-xl transition-all duration-300 ease-out hover:scale-105 active:scale-95 will-change-transform"
            style={{border: '1px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed) 1', borderRadius: '0.75rem'}}
            aria-label="Close"
          >
            <X className="w-5 h-5 text-cyan-400" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="flex space-x-2 mb-6 flex-wrap gap-2">
            <button
              onClick={() => setActiveTab('create')}
              className={`px-4 py-2 rounded-xl font-semibold transition-all duration-300 ease-out hover:scale-105 active:scale-95 will-change-transform ${
                activeTab === 'create'
                  ? 'bg-gradient-to-r from-cyan-600 to-purple-600 text-white'
                  : 'bg-[#1a1f3a]/60 text-cyan-300 hover:bg-[#1a1f3a]/80'
              }`}
              style={activeTab !== 'create' ? {border: '1px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed) 1', borderRadius: '0.75rem'} : {}}
            >
              Create Token
            </button>
            <button
              onClick={() => {
                setActiveTab('my-tokens');
                loadMyTokens();
              }}
              className={`px-4 py-2 rounded-xl font-semibold transition-all duration-300 ease-out hover:scale-105 active:scale-95 will-change-transform ${
                activeTab === 'my-tokens'
                  ? 'bg-gradient-to-r from-cyan-600 to-purple-600 text-white'
                  : 'bg-[#1a1f3a]/60 text-cyan-300 hover:bg-[#1a1f3a]/80'
              }`}
              style={activeTab !== 'my-tokens' ? {border: '1px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed) 1', borderRadius: '0.75rem'} : {}}
            >
              My Tokens
            </button>
          </div>

          {activeTab === 'create' && (
            <div className="space-y-5">
              <div className="bg-cyan-500/10 rounded-2xl p-4" style={{border: '1px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed) 1', borderRadius: '1rem'}}>
                <div className="flex items-center justify-between">
                  <span className="text-cyan-300 text-sm font-medium">Creation Fee</span>
                  {isLoadingFee ? (
                    <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />
                  ) : (
                    <span className="text-white font-semibold">{creationFee} {currentNetwork.currencySymbol}</span>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-cyan-300 text-sm font-medium mb-2.5">Token Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="My Awesome Token"
                  className="w-full bg-black/60 rounded-2xl p-4 text-white placeholder-cyan-400/50 focus:outline-none transition-all duration-200"
                  style={{border: '1px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed) 1', borderRadius: '1rem'}}
                />
              </div>

              <div>
                <label className="block text-cyan-300 text-sm font-medium mb-2.5">Token Symbol *</label>
                <input
                  type="text"
                  value={formData.symbol}
                  onChange={(e) => setFormData({ ...formData, symbol: e.target.value.toUpperCase() })}
                  placeholder="MAT"
                  maxLength={10}
                  className="w-full bg-black/60 rounded-2xl p-4 text-white placeholder-cyan-400/50 focus:outline-none transition-all duration-200 uppercase"
                  style={{border: '1px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed) 1', borderRadius: '1rem'}}
                />
              </div>

              <div>
                <label className="block text-cyan-300 text-sm font-medium mb-2.5">Initial Supply *</label>
                <input
                  type="number"
                  value={formData.initialSupply}
                  onChange={(e) => setFormData({ ...formData, initialSupply: e.target.value })}
                  placeholder="1000000"
                  min="1"
                  step="1"
                  className="w-full bg-black/60 rounded-2xl p-4 text-white placeholder-cyan-400/50 focus:outline-none transition-all duration-200"
                  style={{border: '1px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed) 1', borderRadius: '1rem'}}
                />
                <p className="text-cyan-400/60 text-xs mt-2">Note: Contract will multiply by 10^18 automatically</p>
              </div>

              {error && (
                <div className="bg-red-500/20 rounded-2xl p-4" style={{border: '1px solid', borderImage: 'linear-gradient(135deg, #ef4444, #dc2626) 1', borderRadius: '1rem'}}>
                  <div className="flex items-start space-x-2">
                    <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                    <p className="text-red-400 text-sm">{error}</p>
                  </div>
                </div>
              )}

              {success && (
                <div className="bg-green-500/20 rounded-2xl p-4" style={{border: '1px solid', borderImage: 'linear-gradient(135deg, #10b981, #059669) 1', borderRadius: '1rem'}}>
                  <div className="flex items-start space-x-2">
                    <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                    <p className="text-green-400 text-sm break-all">{success}</p>
                  </div>
                </div>
              )}

              <button
                onClick={handleCreateToken}
                disabled={isCreating || isLoadingFee}
                className="w-full bg-gradient-to-r from-cyan-600 via-purple-600 to-violet-600 hover:from-cyan-700 hover:via-purple-700 hover:to-violet-700 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 text-white font-semibold py-3.5 px-6 rounded-2xl transition-all duration-300 ease-out hover:scale-105 active:scale-95 shadow-lg shadow-cyan-500/30 flex items-center justify-center space-x-2 will-change-transform"
              >
                {isCreating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Creating Token...</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-5 h-5" />
                    <span>Create Token</span>
                  </>
                )}
              </button>
            </div>
          )}

          {activeTab === 'my-tokens' && (
            <div className="space-y-3">
              {isLoadingTokens ? (
                <div className="text-center py-12">
                  <Loader2 className="w-12 h-12 text-cyan-400/50 mx-auto mb-4 animate-spin" />
                  <p className="text-cyan-300">Loading your tokens...</p>
                </div>
              ) : myTokens.length === 0 ? (
                <div className="text-center py-12">
                  <Coins className="w-12 h-12 text-cyan-400/50 mx-auto mb-4" />
                  <p className="text-cyan-300">No tokens created yet</p>
                  <button
                    onClick={() => setActiveTab('create')}
                    className="mt-4 text-cyan-400 hover:text-cyan-300 text-sm underline"
                  >
                    Create your first token
                  </button>
                </div>
              ) : (
                myTokens.map((token) => (
                  <div
                    key={token.address}
                    className="bg-black/60 rounded-2xl p-4 hover:bg-black/80 transition-all duration-300 ease-out hover:scale-[1.01] will-change-transform"
                    style={{border: '1px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed) 1', borderRadius: '1rem'}}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="text-white font-semibold text-lg" style={{fontFamily: 'var(--font-space-grotesk)'}}>{token.name}</h3>
                          <span className="text-cyan-400 font-medium">({token.symbol})</span>
                        </div>
                        <div className="space-y-1 text-sm">
                          <p className="text-cyan-300/80">
                            <span className="font-mono text-xs">{token.address}</span>
                            <button
                              onClick={() => copyAddress(token.address)}
                              className="ml-2 p-1 hover:bg-cyan-500/10 rounded transition-all duration-300 ease-out hover:scale-110 active:scale-95 will-change-transform"
                            >
                              <Copy className="w-3 h-3 text-cyan-400" />
                            </button>
                          </p>
                          <p className="text-cyan-300/60">Total Supply: {parseFloat(token.totalSupply).toLocaleString()} {token.symbol}</p>
                          {token.balance && (
                            <p className="text-cyan-400 font-medium">Your Balance: {parseFloat(token.balance).toLocaleString()} {token.symbol}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

