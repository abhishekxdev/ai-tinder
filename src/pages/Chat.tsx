import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ArrowLeft, Send, MoreVertical, Phone } from 'lucide-react';
import { motion } from 'framer-motion';

export const Chat = () => {
  const { id } = useParams<{ id: string }>();
  const { matches, sendMessage, isTyping } = useApp();
  const [input, setInput] = useState('');
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const match = matches.find(m => m.id === id);
  const typing = id ? isTyping[id] : false;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [match?.chatHistory, typing]);

  if (!match) return <div className="p-8 text-center">Match not found</div>;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendMessage(match.id, input);
    setInput('');
  };

  return (
    <>
      <div className="flex flex-col h-full bg-white relative z-50">
      {/* Header */}
      <div className="h-16 px-4 border-b border-gray-100 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center gap-3">
            <Link to="/matches" className="p-2 -ml-2 hover:bg-gray-100 rounded-full text-gray-600">
                <ArrowLeft size={20} />
            </Link>
            <div className="relative">
                <img src={match.imageUrl} alt={match.name} className="w-10 h-10 rounded-full object-cover" />
                <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full"></div>
            </div>
            <div>
                <h3 className="font-bold text-sm text-gray-900">{match.name}</h3>
                <p className="text-xs text-green-600 font-medium">Online</p>
            </div>
        </div>
        <div className="flex items-center gap-1 text-gray-400">
            <button className="p-2 hover:bg-gray-100 rounded-full"><Phone size={20} /></button>
            <button className="p-2 hover:bg-gray-100 rounded-full"><MoreVertical size={20} /></button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50" ref={scrollRef}>
        {match.chatHistory.length === 0 && (
            <div className="text-center py-8">
                <div className="w-20 h-20 bg-gray-200 rounded-full mx-auto mb-4 overflow-hidden">
                    <img src={match.imageUrl} className="w-full h-full object-cover opacity-50" />
                </div>
                <p className="text-gray-500 text-sm">You matched with {match.name}!</p>
                <p className="text-gray-400 text-xs mt-1">Break the ice with a message.</p>
            </div>
        )}

        {match.chatHistory.map((msg) => (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            key={msg.id} 
            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl p-3 ${
                msg.sender === 'user'
                  ? 'bg-rose-500 text-white rounded-tr-none'
                  : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none shadow-sm'
              }`}
            >
              {msg.type === 'image' && msg.imageUrls?.length ? (
                <div className="grid grid-cols-2 gap-2">
                  {msg.imageUrls.map((url, idx) => (
                    <img
                      key={idx}
                      src={url}
                      alt={`${match.name} outfit ${idx + 1}`}
                      className="w-full h-32 object-cover rounded-xl border border-gray-100 cursor-pointer"
                      onClick={() => setLightboxUrl(url)}
                    />
                  ))}
                </div>
              ) : msg.type === 'video' && msg.videoUrl ? (
                <div className="w-full">
                  <video
                    controls
                    className="w-full rounded-xl border border-gray-200"
                    src={msg.videoUrl}
                  />
                </div>
              ) : (
                <p className="text-sm leading-relaxed">{msg.text}</p>
              )}
              <span
                className={`text-[10px] block mt-1 ${
                  msg.sender === 'user' ? 'text-rose-100' : 'text-gray-400'
                }`}
              >
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </motion.div>
        ))}
        
        {typing && (
            <div className="flex justify-start">
                <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-none p-3 shadow-sm flex gap-1 items-center">
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75"></span>
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></span>
                </div>
            </div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="p-4 bg-white border-t border-gray-100 flex gap-2 items-center">
        <div className="flex-1 relative">
            <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type a message..."
                className="w-full bg-gray-100 rounded-full py-3 px-4 pr-10 focus:outline-none focus:ring-2 focus:ring-rose-500/50 transition-all"
            />
        </div>
        <button 
            type="submit" 
            disabled={!input.trim()}
            className="p-3 bg-rose-500 text-white rounded-full hover:bg-rose-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg shadow-rose-500/30"
        >
            <Send size={20} className={input.trim() ? "translate-x-0.5" : ""} />
        </button>
      </form>
      </div>
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setLightboxUrl(null)}
        >
          <div className="max-h-full max-w-5xl">
            <img
              src={lightboxUrl}
              alt="Full size"
              className="max-h-full max-w-full rounded-2xl shadow-2xl"
            />
          </div>
        </div>
      )}
    </>
  );
};
