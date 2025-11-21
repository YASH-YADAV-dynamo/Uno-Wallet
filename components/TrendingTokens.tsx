'use client';

import { useState, useEffect } from 'react';
import { getTrendingTokens, TrendingToken } from '@/lib/services/coingecko';
import { TrendingUp, TrendingDown, Loader2, X, ExternalLink } from 'lucide-react';

interface TrendingTokensProps {
  onClose: () => void;
}

export default function TrendingTokens({ onClose }: TrendingTokensProps) {
  const [tokens, setTokens] = useState<TrendingToken[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTrending = async () => {
      try {
        setIsLoading(true);
        setError('');
        const trending = await getTrendingTokens();
        setTokens(trending);
      } catch (err: any) {
        console.error('Error loading trending tokens:', err);
        setError(err.message || 'Failed to load trending tokens');
      } finally {
        setIsLoading(false);
      }
    };

    fetchTrending();
  }, []);

  const formatPrice = (price?: number) => {
    if (!price) return 'N/A';
    if (price < 0.01) return `$${price.toFixed(6)}`;
    if (price < 1) return `$${price.toFixed(4)}`;
    return `$${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatChange = (change?: number) => {
    if (change === undefined || change === null) return 'N/A';
    const isPositive = change >= 0;
    return (
      <span className={`flex items-center space-x-1 ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
        {isPositive ? (
          <TrendingUp className="w-4 h-4" />
        ) : (
          <TrendingDown className="w-4 h-4" />
        )}
        <span>{Math.abs(change).toFixed(2)}%</span>
      </span>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-slate-800/95 backdrop-blur-xl rounded-2xl md:rounded-3xl border border-purple-500/30 p-5 md:p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between mb-5 md:mb-6 flex-wrap gap-3">
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-white">Trending Tokens</h2>
            <p className="text-purple-300/80 text-xs md:text-sm mt-1">Powered by CoinGecko</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-700/50 rounded-xl transition-all duration-200 active:scale-95"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-purple-400" />
          </button>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
            <span className="ml-3 text-purple-300">Loading trending tokens...</span>
          </div>
        ) : error ? (
          <div className="bg-red-500/20 border border-red-500/50 rounded-xl p-4 text-center">
            <p className="text-red-400">{error}</p>
          </div>
        ) : tokens.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-purple-300">No trending tokens found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {tokens.map((token, index) => (
              <div
                key={token.id}
                className="bg-slate-900/60 rounded-xl md:rounded-2xl p-3 md:p-4 border border-purple-500/20 hover:bg-slate-900/80 hover:border-purple-500/40 transition-all duration-200 animate-fadeIn"
              >
                <div className="flex items-start sm:items-center justify-between gap-3">
                  <div className="flex items-center space-x-3 md:space-x-4 flex-1 min-w-0">
                    <div className="text-purple-400 font-bold text-xs md:text-sm w-5 md:w-6 flex-shrink-0">
                      #{index + 1}
                    </div>
                    {token.thumb && (
                      <img
                        src={token.thumb}
                        alt={token.name}
                        className="w-8 h-8 md:w-10 md:h-10 rounded-full flex-shrink-0"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                        <h3 className="text-white font-semibold text-sm md:text-base truncate">{token.name}</h3>
                        <span className="text-purple-400 text-xs md:text-sm font-medium">
                          {token.symbol}
                        </span>
                      </div>
                      {token.market_cap_rank && (
                        <p className="text-purple-300/70 text-xs mt-1">
                          Rank #{token.market_cap_rank}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 md:space-x-6 flex-shrink-0">
                    <div className="text-right">
                      <p className="text-white font-semibold text-sm md:text-base">
                        {formatPrice(token.price_usd)}
                      </p>
                      {token.price_change_24h !== undefined && (
                        <div className="mt-1">
                          {formatChange(token.price_change_24h)}
                        </div>
                      )}
                    </div>
                    <a
                      href={`https://www.coingecko.com/en/coins/${token.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 hover:bg-slate-700/50 rounded-lg transition-all duration-200 active:scale-95"
                      title="View on CoinGecko"
                      aria-label="View on CoinGecko"
                    >
                      <ExternalLink className="w-4 h-4 text-purple-400" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 pt-4 border-t border-purple-500/30">
          <p className="text-purple-300/70 text-xs text-center">
            Data provided by CoinGecko. Prices update in real-time.
          </p>
        </div>
      </div>
    </div>
  );
}

