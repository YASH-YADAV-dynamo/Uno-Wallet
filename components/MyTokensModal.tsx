'use client';

import { useState, useEffect } from 'react';
import { useWallet } from '@/contexts/WalletContext';
import { TokenFactoryService, TokenInfo } from '@/lib/services/tokenFactoryService';
import { getStoredTokens } from '@/lib/wallet/tokenStorage';
import { X, Send, Crown, Gift, Loader2, AlertCircle, CheckCircle, Copy } from 'lucide-react';
import { ethers } from 'ethers';

export default function MyTokensModal({ onClose }: { onClose: () => void }) {
  const { wallet, currentNetwork, refreshBalance } = useWallet();
  const [tokens, setTokens] = useState<TokenInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedToken, setSelectedToken] = useState<TokenInfo | null>(null);
  const [activeAction, setActiveAction] = useState<'send' | 'transferOwnership' | 'distributeRoyalty' | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const [sendForm, setSendForm] = useState({
    to: '',
    amount: '',
  });

  const [ownershipForm, setOwnershipForm] = useState({
    newOwner: '',
  });

  const [royaltyForm, setRoyaltyForm] = useState({
    recipients: '',
    amounts: '',
  });

  useEffect(() => {
    if (wallet && currentNetwork) {
      loadTokens();
    }
  }, [wallet, currentNetwork]);

  const loadTokens = async () => {
    if (!wallet) return;
    try {
      setIsLoading(true);
      const storedTokens = getStoredTokens(currentNetwork.chainId);
      const service = new TokenFactoryService(currentNetwork, wallet.privateKey);
      
      const tokenInfos = await Promise.all(
        storedTokens.map(async (stored) => {
          try {
            const info = await service.getTokenInfo(stored.address, wallet.address);
            return info;
          } catch {
            return null;
          }
        })
      );

      setTokens(tokenInfos.filter((t): t is TokenInfo => t !== null));
    } catch (err: any) {
      console.error('Error loading tokens:', err);
      setError('Failed to load tokens');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendToken = async () => {
    if (!selectedToken || !wallet) return;

    if (!sendForm.to || !sendForm.amount) {
      setError('Please fill in all fields');
      return;
    }

    if (!ethers.isAddress(sendForm.to)) {
      setError('Invalid recipient address');
      return;
    }

    const amount = parseFloat(sendForm.amount);
    if (amount <= 0 || amount > parseFloat(selectedToken.balance || '0')) {
      setError('Invalid amount');
      return;
    }

    try {
      setIsProcessing(true);
      setError('');
      setSuccess('');

      const service = new TokenFactoryService(currentNetwork, wallet.privateKey);
      const provider = new ethers.JsonRpcProvider(currentNetwork.rpcUrl);
      const signer = new ethers.Wallet(wallet.privateKey, provider);
      const tokenContract = new ethers.Contract(
        selectedToken.address,
        require('@/lib/contracts/customToken.json'),
        signer
      );

      const amountWei = ethers.parseUnits(sendForm.amount, selectedToken.decimals);
      const tx = await tokenContract.transferTo(sendForm.to, amountWei);
      await tx.wait();

      setSuccess(`Successfully sent ${sendForm.amount} ${selectedToken.symbol} to ${sendForm.to}`);
      setTimeout(() => {
        refreshBalance();
        loadTokens();
        setActiveAction(null);
        setSendForm({ to: '', amount: '' });
      }, 2000);
    } catch (err: any) {
      console.error('Error sending token:', err);
      setError(err.message || 'Failed to send token');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleTransferOwnership = async () => {
    if (!selectedToken || !wallet) return;

    if (!ownershipForm.newOwner) {
      setError('Please enter new owner address');
      return;
    }

    if (!ethers.isAddress(ownershipForm.newOwner)) {
      setError('Invalid owner address');
      return;
    }

    try {
      setIsProcessing(true);
      setError('');
      setSuccess('');

      const provider = new ethers.JsonRpcProvider(currentNetwork.rpcUrl);
      const signer = new ethers.Wallet(wallet.privateKey, provider);
      const tokenContract = new ethers.Contract(
        selectedToken.address,
        require('@/lib/contracts/customToken.json'),
        signer
      );

      const owner = await tokenContract.owner();
      if (owner.toLowerCase() !== wallet.address.toLowerCase()) {
        setError('You are not the owner of this token');
        return;
      }

      const tx = await tokenContract.transferOwnership(ownershipForm.newOwner);
      await tx.wait();

      setSuccess(`Ownership transferred to ${ownershipForm.newOwner}`);
      setTimeout(() => {
        loadTokens();
        setActiveAction(null);
        setOwnershipForm({ newOwner: '' });
      }, 2000);
    } catch (err: any) {
      console.error('Error transferring ownership:', err);
      setError(err.message || 'Failed to transfer ownership');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDistributeRoyalty = async () => {
    if (!selectedToken || !wallet) return;

    if (!royaltyForm.recipients || !royaltyForm.amounts) {
      setError('Please fill in all fields');
      return;
    }

    try {
      setIsProcessing(true);
      setError('');
      setSuccess('');

      const recipients = royaltyForm.recipients.split(',').map(r => r.trim());
      const amounts = royaltyForm.amounts.split(',').map(a => a.trim());

      if (recipients.length !== amounts.length) {
        setError('Recipients and amounts count must match');
        return;
      }

      recipients.forEach(addr => {
        if (!ethers.isAddress(addr)) {
          throw new Error(`Invalid address: ${addr}`);
        }
      });

      const provider = new ethers.JsonRpcProvider(currentNetwork.rpcUrl);
      const signer = new ethers.Wallet(wallet.privateKey, provider);
      const tokenContract = new ethers.Contract(
        selectedToken.address,
        require('@/lib/contracts/customToken.json'),
        signer
      );

      const owner = await tokenContract.owner();
      if (owner.toLowerCase() !== wallet.address.toLowerCase()) {
        setError('You are not the owner of this token');
        return;
      }

      const amountsWei = amounts.map(amount => ethers.parseUnits(amount, 0));
      const tx = await tokenContract.distributeRoyalty(recipients, amountsWei);
      await tx.wait();

      setSuccess(`Royalty distributed to ${recipients.length} recipients`);
      setTimeout(() => {
        refreshBalance();
        loadTokens();
        setActiveAction(null);
        setRoyaltyForm({ recipients: '', amounts: '' });
      }, 2000);
    } catch (err: any) {
      console.error('Error distributing royalty:', err);
      setError(err.message || 'Failed to distribute royalty');
    } finally {
      setIsProcessing(false);
    }
  };

  const copyAddress = (address: string) => {
    navigator.clipboard.writeText(address);
  };

  if (!wallet) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-black/80 backdrop-blur-xl rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl shadow-cyan-500/20 flex flex-col" style={{border: '2px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed, #00d4ff) 1', borderRadius: '1.5rem'}}>
        <div className="flex items-center justify-between p-6 border-b" style={{borderBottom: '1px solid', borderImage: 'linear-gradient(90deg, transparent, #00d4ff, transparent) 1'}}>
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-r from-cyan-600 to-purple-600 rounded-xl">
              <Gift className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-white" style={{fontFamily: 'var(--font-space-grotesk)'}}>My Tokens & Assets</h2>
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
          {isLoading ? (
            <div className="text-center py-12">
              <Loader2 className="w-12 h-12 text-cyan-400/50 mx-auto mb-4 animate-spin" />
              <p className="text-cyan-300">Loading your tokens...</p>
            </div>
          ) : tokens.length === 0 ? (
            <div className="text-center py-12">
              <Gift className="w-12 h-12 text-cyan-400/50 mx-auto mb-4" />
              <p className="text-cyan-300">No tokens found</p>
              <p className="text-cyan-300/60 text-sm mt-2">Create tokens using the Token Factory</p>
            </div>
          ) : !activeAction ? (
            <div className="space-y-3">
              {tokens.map((token) => (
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
                      <div className="space-y-1 text-sm mb-3">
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
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => {
                            setSelectedToken(token);
                            setActiveAction('send');
                          }}
                          className="flex items-center space-x-2 px-3 py-1.5 bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-700 hover:to-purple-700 text-white text-sm font-semibold rounded-lg transition-all duration-300 ease-out hover:scale-105 active:scale-95 will-change-transform"
                        >
                          <Send className="w-4 h-4" />
                          <span>Send</span>
                        </button>
                        <button
                          onClick={async () => {
                            try {
                              const provider = new ethers.JsonRpcProvider(currentNetwork.rpcUrl);
                              const tokenContract = new ethers.Contract(
                                token.address,
                                require('@/lib/contracts/customToken.json'),
                                provider
                              );
                              const owner = await tokenContract.owner();
                              if (owner.toLowerCase() === wallet.address.toLowerCase()) {
                                setSelectedToken(token);
                                setActiveAction('transferOwnership');
                              } else {
                                setError('You are not the owner of this token');
                              }
                            } catch (err) {
                              setError('Failed to check ownership');
                            }
                          }}
                          className="flex items-center space-x-2 px-3 py-1.5 bg-[#1a1f3a]/60 hover:bg-[#1a1f3a]/80 text-cyan-300 text-sm font-semibold rounded-lg transition-all duration-300 ease-out hover:scale-105 active:scale-95 will-change-transform"
                          style={{border: '1px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed) 1', borderRadius: '0.5rem'}}
                        >
                          <Crown className="w-4 h-4" />
                          <span>Transfer Ownership</span>
                        </button>
                        <button
                          onClick={async () => {
                            try {
                              const provider = new ethers.JsonRpcProvider(currentNetwork.rpcUrl);
                              const tokenContract = new ethers.Contract(
                                token.address,
                                require('@/lib/contracts/customToken.json'),
                                provider
                              );
                              const owner = await tokenContract.owner();
                              if (owner.toLowerCase() === wallet.address.toLowerCase()) {
                                setSelectedToken(token);
                                setActiveAction('distributeRoyalty');
                              } else {
                                setError('You are not the owner of this token');
                              }
                            } catch (err) {
                              setError('Failed to check ownership');
                            }
                          }}
                          className="flex items-center space-x-2 px-3 py-1.5 bg-[#1a1f3a]/60 hover:bg-[#1a1f3a]/80 text-cyan-300 text-sm font-semibold rounded-lg transition-all duration-300 ease-out hover:scale-105 active:scale-95 will-change-transform"
                          style={{border: '1px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed) 1', borderRadius: '0.5rem'}}
                        >
                          <Gift className="w-4 h-4" />
                          <span>Distribute Royalty</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-5">
              <button
                onClick={() => {
                  setActiveAction(null);
                  setSelectedToken(null);
                  setError('');
                  setSuccess('');
                }}
                className="text-cyan-400 hover:text-cyan-300 text-sm font-medium flex items-center space-x-2 transition-all duration-300 ease-out hover:scale-105 active:scale-95 will-change-transform"
              >
                <span>← Back</span>
              </button>

              {activeAction === 'send' && selectedToken && (
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-white" style={{fontFamily: 'var(--font-space-grotesk)'}}>Send {selectedToken.symbol}</h3>
                  <div>
                    <label className="block text-cyan-300 text-sm font-medium mb-2">Recipient Address *</label>
                    <input
                      type="text"
                      value={sendForm.to}
                      onChange={(e) => setSendForm({ ...sendForm, to: e.target.value })}
                      placeholder="0x..."
                      className="w-full bg-black/60 rounded-2xl p-4 text-white placeholder-cyan-400/50 focus:outline-none transition-all duration-300 ease-out font-mono text-sm"
                      style={{border: '1px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed) 1', borderRadius: '1rem'}}
                    />
                  </div>
                  <div>
                    <label className="block text-cyan-300 text-sm font-medium mb-2">Amount *</label>
                    <input
                      type="number"
                      value={sendForm.amount}
                      onChange={(e) => setSendForm({ ...sendForm, amount: e.target.value })}
                      placeholder="0.0"
                      step="0.0001"
                      className="w-full bg-black/60 rounded-2xl p-4 text-white placeholder-cyan-400/50 focus:outline-none transition-all duration-300 ease-out"
                      style={{border: '1px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed) 1', borderRadius: '1rem'}}
                    />
                    <p className="text-cyan-400/60 text-xs mt-2">Available: {selectedToken.balance || '0'} {selectedToken.symbol}</p>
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
                    onClick={handleSendToken}
                    disabled={isProcessing}
                    className="w-full bg-gradient-to-r from-cyan-600 via-purple-600 to-violet-600 hover:from-cyan-700 hover:via-purple-700 hover:to-violet-700 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 text-white font-semibold py-3.5 px-6 rounded-2xl transition-all duration-300 ease-out hover:scale-105 active:scale-95 shadow-lg shadow-cyan-500/30 flex items-center justify-center space-x-2 will-change-transform"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-5 h-5" />
                        <span>Send Token</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {activeAction === 'transferOwnership' && selectedToken && (
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-white" style={{fontFamily: 'var(--font-space-grotesk)'}}>Transfer Ownership</h3>
                  <div>
                    <label className="block text-cyan-300 text-sm font-medium mb-2">New Owner Address *</label>
                    <input
                      type="text"
                      value={ownershipForm.newOwner}
                      onChange={(e) => setOwnershipForm({ newOwner: e.target.value })}
                      placeholder="0x..."
                      className="w-full bg-black/60 rounded-2xl p-4 text-white placeholder-cyan-400/50 focus:outline-none transition-all duration-300 ease-out font-mono text-sm"
                      style={{border: '1px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed) 1', borderRadius: '1rem'}}
                    />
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
                    onClick={handleTransferOwnership}
                    disabled={isProcessing}
                    className="w-full bg-gradient-to-r from-cyan-600 via-purple-600 to-violet-600 hover:from-cyan-700 hover:via-purple-700 hover:to-violet-700 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 text-white font-semibold py-3.5 px-6 rounded-2xl transition-all duration-300 ease-out hover:scale-105 active:scale-95 shadow-lg shadow-cyan-500/30 flex items-center justify-center space-x-2 will-change-transform"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Transferring...</span>
                      </>
                    ) : (
                      <>
                        <Crown className="w-5 h-5" />
                        <span>Transfer Ownership</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {activeAction === 'distributeRoyalty' && selectedToken && (
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-white" style={{fontFamily: 'var(--font-space-grotesk)'}}>Distribute Royalty</h3>
                  <div>
                    <label className="block text-cyan-300 text-sm font-medium mb-2">Recipients (comma-separated) *</label>
                    <input
                      type="text"
                      value={royaltyForm.recipients}
                      onChange={(e) => setRoyaltyForm({ ...royaltyForm, recipients: e.target.value })}
                      placeholder="0x..., 0x..., 0x..."
                      className="w-full bg-black/60 rounded-2xl p-4 text-white placeholder-cyan-400/50 focus:outline-none transition-all duration-300 ease-out font-mono text-sm"
                      style={{border: '1px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed) 1', borderRadius: '1rem'}}
                    />
                  </div>
                  <div>
                    <label className="block text-cyan-300 text-sm font-medium mb-2">Amounts (comma-separated) *</label>
                    <input
                      type="text"
                      value={royaltyForm.amounts}
                      onChange={(e) => setRoyaltyForm({ ...royaltyForm, amounts: e.target.value })}
                      placeholder="100, 200, 300"
                      className="w-full bg-black/60 rounded-2xl p-4 text-white placeholder-cyan-400/50 focus:outline-none transition-all duration-300 ease-out"
                      style={{border: '1px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed) 1', borderRadius: '1rem'}}
                    />
                    <p className="text-cyan-400/60 text-xs mt-2">Note: Contract will multiply amounts by decimals automatically</p>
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
                    onClick={handleDistributeRoyalty}
                    disabled={isProcessing}
                    className="w-full bg-gradient-to-r from-cyan-600 via-purple-600 to-violet-600 hover:from-cyan-700 hover:via-purple-700 hover:to-violet-700 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 text-white font-semibold py-3.5 px-6 rounded-2xl transition-all duration-300 ease-out hover:scale-105 active:scale-95 shadow-lg shadow-cyan-500/30 flex items-center justify-center space-x-2 will-change-transform"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Distributing...</span>
                      </>
                    ) : (
                      <>
                        <Gift className="w-5 h-5" />
                        <span>Distribute Royalty</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

