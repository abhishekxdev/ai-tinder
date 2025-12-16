import React, { useState } from 'react';
import { motion, PanInfo, useMotionValue, useTransform } from 'framer-motion';
import { Profile } from '../types';
import { X, Heart, Info } from 'lucide-react';

interface CardProps {
  profile: Profile;
  onSwipeRight: () => void;
  onSwipeLeft: () => void;
  active: boolean;
}

export const Card = ({ profile, onSwipeRight, onSwipeLeft, active }: CardProps) => {
  const [exitX, setExitX] = useState<number | null>(null);
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-25, 25]);
  const opacity = useTransform(x, [-200, -150, 0, 150, 200], [0.5, 1, 1, 1, 0.5]);
  
  // Overlay opacities
  const likeOpacity = useTransform(x, [50, 150], [0, 1]);
  const nopeOpacity = useTransform(x, [-150, -50], [1, 0]);

  const handleDragEnd = (event: any, info: PanInfo) => {
    if (info.offset.x > 100) {
      setExitX(200);
      onSwipeRight();
    } else if (info.offset.x < -100) {
      setExitX(-200);
      onSwipeLeft();
    }
  };

  if (!active) return null;

  return (
    <motion.div
      className="absolute inset-0 p-4 h-full w-full flex items-center justify-center pointer-events-none"
      style={{ x, rotate, opacity }}
      animate={exitX !== null ? { x: exitX * 2, opacity: 0 } : undefined}
      transition={{ duration: 0.3 }}
      drag={true}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      onDragEnd={handleDragEnd}
    >
      <div className="relative w-full h-full max-h-[600px] rounded-3xl overflow-hidden shadow-xl bg-white pointer-events-auto cursor-grab active:cursor-grabbing">
        <img 
          src={profile.imageUrl} 
          alt={profile.name} 
          className="w-full h-full object-cover pointer-events-none"
        />
        
        {/* Gradients */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/80" />

        {/* Swipe Indicators */}
        <motion.div style={{ opacity: likeOpacity }} className="absolute top-8 left-8 border-4 border-green-500 rounded-lg px-4 py-2 -rotate-12 z-10">
            <span className="text-green-500 font-bold text-4xl uppercase tracking-widest">Like</span>
        </motion.div>
        <motion.div style={{ opacity: nopeOpacity }} className="absolute top-8 right-8 border-4 border-red-500 rounded-lg px-4 py-2 rotate-12 z-10">
            <span className="text-red-500 font-bold text-4xl uppercase tracking-widest">Nope</span>
        </motion.div>

        {/* Info */}
        <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
          <div className="flex items-end justify-between mb-2">
            <div>
                <h2 className="text-3xl font-bold flex items-baseline gap-2">
                {profile.name} <span className="text-xl font-normal opacity-90">{profile.age}</span>
                </h2>
                <p className="text-white/90 text-sm font-medium">{profile.job}</p>
            </div>
            <button className="p-2 bg-white/20 backdrop-blur-md rounded-full hover:bg-white/30 transition-colors">
                <Info size={20} />
            </button>
          </div>
          
          <p className="text-white/80 text-sm line-clamp-2 mb-4">{profile.bio}</p>
          
          <div className="flex gap-2 flex-wrap">
            {profile.interests.slice(0, 3).map((interest, i) => (
                <span key={i} className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-xs font-medium">
                    {interest}
                </span>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
