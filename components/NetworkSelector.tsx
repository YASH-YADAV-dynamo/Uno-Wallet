'use client';

import { useState } from 'react';
import { useWallet } from '@/contexts/WalletContext';
import { addCustomNetwork, removeCustomNetwork, Network } from '@/lib/wallet/networks';
import { X, Plus, Trash2, Check } from 'lucide-react';

export default function NetworkSelector({ onClose }: { onClose: () => void }) {
  const { networks, currentNetwork, setNetwork, refreshNetworks } = useWallet();
  const [showAddNetwork, setShowAddNetwork] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    rpcUrl: '',
    chainId: '',
    currency: '',
    currencySymbol: '',
    blockExplorer: '',
  });
  const [error, setError] = useState('');

  const handleAddNetwork = () => {
    try {
      if (!formData.name || !formData.rpcUrl || !formData.chainId || !formData.currencySymbol) {
        setError('Please fill in all required fields');
        return;
      }

      const chainId = parseInt(formData.chainId);
      if (isNaN(chainId)) {
        setError('Invalid Chain ID');
        return;
      }

      const newNetwork: Network = {
        id: `custom-${chainId}`,
        name: formData.name,
        rpcUrl: formData.rpcUrl,
        chainId: chainId,
        currency: formData.currency || formData.currencySymbol,
        currencySymbol: formData.currencySymbol,
        blockExplorer: formData.blockExplorer || undefined,
        isCustom: true,
      };

      addCustomNetwork(newNetwork);
      refreshNetworks();
      setNetwork(chainId);
      setShowAddNetwork(false);
      setFormData({
        name: '',
        rpcUrl: '',
        chainId: '',
        currency: '',
        currencySymbol: '',
        blockExplorer: '',
      });
      setError('');
    } catch (err: any) {
      setError(err.message || 'Failed to add network');
    }
  };

  const handleRemoveNetwork = (chainId: number) => {
    if (currentNetwork.chainId === chainId) {
      setError('Cannot remove the currently active network');
      return;
    }
    removeCustomNetwork(chainId);
    refreshNetworks();
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-black/80 backdrop-blur-xl rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl shadow-cyan-500/20 flex flex-col" style={{border: '2px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed, #00d4ff) 1', borderRadius: '1.5rem'}}>
        <div className="flex items-center justify-between p-6 border-b" style={{borderBottom: '1px solid', borderImage: 'linear-gradient(90deg, transparent, #00d4ff, transparent) 1'}}>
          <h2 className="text-2xl md:text-3xl font-bold text-white" style={{fontFamily: 'var(--font-space-grotesk)'}}>Select Network</h2>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setShowAddNetwork(true)}
              className="p-2.5 bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-700 hover:to-purple-700 rounded-xl transition-all duration-300 ease-out hover:scale-105 active:scale-95 shadow-lg shadow-cyan-500/30 will-change-transform"
              aria-label="Add network"
            >
              <Plus className="w-5 h-5 text-white" />
            </button>
            <button
              onClick={onClose}
              className="p-2.5 hover:bg-slate-800/50 rounded-xl transition-all duration-300 ease-out hover:scale-105 active:scale-95 will-change-transform"
              style={{border: '1px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed) 1', borderRadius: '0.75rem'}}
              aria-label="Close"
            >
              <X className="w-5 h-5 text-cyan-400" />
            </button>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6">

        {showAddNetwork ? (
          <div className="space-y-5">
            <h3 className="text-2xl font-bold text-white" style={{fontFamily: 'var(--font-space-grotesk)'}}>Add Custom Network</h3>
            
            <div>
              <label className="block text-cyan-300 text-sm font-medium mb-2.5">Network Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ethereum Mainnet"
                className="w-full bg-black/60 rounded-2xl p-4 text-white placeholder-cyan-400/50 focus:outline-none transition-all duration-200"
                style={{border: '1px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed) 1', borderRadius: '1rem'}}
              />
            </div>

            <div>
              <label className="block text-cyan-300 text-sm font-medium mb-2.5">RPC URL *</label>
              <input
                type="text"
                value={formData.rpcUrl}
                onChange={(e) => setFormData({ ...formData, rpcUrl: e.target.value })}
                placeholder="https://..."
                className="w-full bg-black/60 rounded-2xl p-4 text-white placeholder-cyan-400/50 focus:outline-none transition-all duration-200 font-mono text-sm"
                style={{border: '1px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed) 1', borderRadius: '1rem'}}
              />
            </div>

            <div>
              <label className="block text-cyan-300 text-sm font-medium mb-2.5">Chain ID *</label>
              <input
                type="number"
                value={formData.chainId}
                onChange={(e) => setFormData({ ...formData, chainId: e.target.value })}
                placeholder="1"
                className="w-full bg-black/60 rounded-2xl p-4 text-white placeholder-cyan-400/50 focus:outline-none transition-all duration-200"
                style={{border: '1px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed) 1', borderRadius: '1rem'}}
              />
            </div>

            <div>
              <label className="block text-cyan-300 text-sm font-medium mb-2.5">Currency Symbol *</label>
              <input
                type="text"
                value={formData.currencySymbol}
                onChange={(e) => setFormData({ ...formData, currencySymbol: e.target.value })}
                placeholder="ETH"
                className="w-full bg-black/60 rounded-2xl p-4 text-white placeholder-cyan-400/50 focus:outline-none transition-all duration-200"
                style={{border: '1px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed) 1', borderRadius: '1rem'}}
              />
            </div>

            <div>
              <label className="block text-cyan-300 text-sm font-medium mb-2.5">Block Explorer URL</label>
              <input
                type="text"
                value={formData.blockExplorer}
                onChange={(e) => setFormData({ ...formData, blockExplorer: e.target.value })}
                placeholder="https://etherscan.io"
                className="w-full bg-black/60 rounded-2xl p-4 text-white placeholder-cyan-400/50 focus:outline-none transition-all duration-200 font-mono text-sm"
                style={{border: '1px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed) 1', borderRadius: '1rem'}}
              />
            </div>

            {error && (
              <div className="bg-red-500/20 rounded-2xl p-4" style={{border: '1px solid', borderImage: 'linear-gradient(135deg, #ef4444, #dc2626) 1', borderRadius: '1rem'}}>
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            <div className="flex space-x-4 pt-2">
              <button
                onClick={() => {
                  setShowAddNetwork(false);
                  setError('');
                  setFormData({
                    name: '',
                    rpcUrl: '',
                    chainId: '',
                    currency: '',
                    currencySymbol: '',
                    blockExplorer: '',
                  });
                }}
                className="flex-1 bg-[#1a1f3a]/60 hover:bg-[#1a1f3a]/80 text-white font-semibold py-3.5 px-6 rounded-2xl transition-all duration-200 active:scale-95"
                style={{border: '1px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed) 1', borderRadius: '1rem'}}
              >
                Cancel
              </button>
              <button
                onClick={handleAddNetwork}
                className="flex-1 bg-gradient-to-r from-cyan-600 via-purple-600 to-violet-600 hover:from-cyan-700 hover:via-purple-700 hover:to-violet-700 text-white font-semibold py-3.5 px-6 rounded-2xl transition-all duration-200 active:scale-95 shadow-lg shadow-cyan-500/30"
              >
                Add Network
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {networks.map((network) => (
              <div
                key={network.chainId}
                className={`flex items-center justify-between p-5 rounded-2xl transition-all duration-300 ease-out cursor-pointer hover:scale-[1.02] active:scale-[0.98] will-change-transform ${
                  currentNetwork.chainId === network.chainId
                    ? 'bg-cyan-500/10'
                    : 'bg-black/40 hover:bg-black/60'
                }`}
                style={{border: '1px solid', borderImage: currentNetwork.chainId === network.chainId ? 'linear-gradient(135deg, #00d4ff, #7c3aed) 1' : 'linear-gradient(135deg, rgba(0,212,255,0.3), rgba(124,58,237,0.3)) 1', borderRadius: '1rem'}}
                onClick={() => {
                  setNetwork(network.chainId);
                  onClose();
                }}
              >
                <div className="flex-1">
                  <div className="flex items-center space-x-3">
                    <h3 className="text-white font-semibold text-lg" style={{fontFamily: 'var(--font-space-grotesk)'}}>{network.name}</h3>
                    {network.isCustom && (
                      <span className="text-xs bg-cyan-500/20 text-cyan-300 px-3 py-1 rounded-full font-medium">Custom</span>
                    )}
                  </div>
                  <p className="text-cyan-300/80 text-sm mt-1">Chain ID: {network.chainId}</p>
                </div>
                <div className="flex items-center space-x-3">
                  {currentNetwork.chainId === network.chainId && (
                    <div className="w-6 h-6 rounded-full bg-gradient-to-r from-cyan-500 to-purple-500 flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  )}
                  {network.isCustom && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveNetwork(network.chainId);
                      }}
                      className="p-2.5 hover:bg-red-600/20 rounded-xl transition-all duration-300 ease-out hover:scale-105 active:scale-95 will-change-transform"
                      style={{border: '1px solid', borderImage: 'linear-gradient(135deg, #ef4444, #dc2626) 1', borderRadius: '0.75rem'}}
                    >
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
        </div>
      </div>
    </div>
  );
}

