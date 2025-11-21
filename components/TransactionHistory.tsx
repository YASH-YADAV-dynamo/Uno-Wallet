'use client';

import { Clock } from 'lucide-react';

export default function TransactionHistory() {
  return (
    <div className="bg-black/60 backdrop-blur-xl rounded-2xl md:rounded-3xl p-4 sm:p-5 md:p-6 lg:p-8 shadow-2xl shadow-cyan-500/20 flex-1 flex flex-col min-h-0" style={{border: '2px solid', borderImage: 'linear-gradient(135deg, #00d4ff, #7c3aed, #00d4ff) 1', borderRadius: '1.5rem'}}>
      <div className="flex items-center justify-between mb-5 md:mb-6 flex-wrap gap-3">
        <h2 className="text-xl md:text-2xl font-bold text-white">Transaction History</h2>
      </div>
      
      <div className="flex-1 flex items-center justify-center py-16 md:py-20">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 md:w-24 md:h-24 rounded-full bg-cyan-500/10 mb-6">
            <Clock className="w-10 h-10 md:w-12 md:h-12 text-cyan-400/60" />
          </div>
          <h3 className="text-2xl md:text-3xl font-bold text-white mb-3" style={{fontFamily: 'var(--font-space-grotesk)'}}>Coming Soon</h3>
          <p className="text-cyan-300/80 text-sm md:text-base max-w-md mx-auto">
            Transaction history feature is under development. Stay tuned for updates!
          </p>
        </div>
      </div>
    </div>
  );
}

