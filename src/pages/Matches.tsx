import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Search } from 'lucide-react';

export const Matches = () => {
  const { matches } = useApp();

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 pb-2">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Messages</h1>
        
        {/* Search Bar */}
        <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
                type="text" 
                placeholder="Search matches" 
                className="w-full bg-gray-100 rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20"
            />
        </div>

        {/* New Matches Row */}
        <div className="mb-6">
            <h3 className="text-xs font-bold text-rose-500 uppercase tracking-wider mb-3">New Matches</h3>
            <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                {matches.length === 0 && <p className="text-gray-400 text-sm italic">No matches yet. Start swiping!</p>}
                {matches.map(match => (
                    <Link to={`/chat/${match.id}`} key={match.id} className="flex flex-col items-center gap-1 min-w-[70px]">
                        <div className="w-16 h-16 rounded-full p-0.5 bg-gradient-to-tr from-rose-500 to-orange-400">
                            <img src={match.imageUrl} alt={match.name} className="w-full h-full rounded-full object-cover border-2 border-white" />
                        </div>
                        <span className="text-xs font-semibold text-gray-700">{match.name}</span>
                    </Link>
                ))}
            </div>
        </div>
      </div>

      {/* Messages List */}
      <div className="flex-1 overflow-y-auto">
        <h3 className="px-4 text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Conversations</h3>
        <div className="flex flex-col">
            {matches.map(match => (
                <Link to={`/chat/${match.id}`} key={match.id} className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0">
                    <div className="relative">
                        <img src={match.imageUrl} alt={match.name} className="w-14 h-14 rounded-full object-cover" />
                        {/* Online indicator */}
                        <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></div>
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-baseline mb-1">
                            <h4 className="font-semibold text-gray-900">{match.name}</h4>
                            <span className="text-xs text-gray-400">
                                {match.chatHistory.length > 0 ? 'Now' : 'New'}
                            </span>
                        </div>
                        <p className="text-sm text-gray-500 truncate">
                            {match.lastMessage || <span className="text-rose-500 italic">Matched! Say hello 👋</span>}
                        </p>
                    </div>
                </Link>
            ))}
        </div>
      </div>
    </div>
  );
};
