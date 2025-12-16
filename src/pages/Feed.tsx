import React from 'react';
import { useApp } from '../context/AppContext';
import { Card } from '../components/Card';
import { RefreshCw } from 'lucide-react';

export const Feed = () => {
  const { profiles, currentProfileIndex, swipeRight, swipeLeft } = useApp();

  // We show the current card and the one behind it for stacking effect
  const currentProfile = profiles[currentProfileIndex];
  const nextProfile = profiles[currentProfileIndex + 1];

  if (!currentProfile) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center">
        <div className="w-20 h-20 bg-rose-100 rounded-full flex items-center justify-center mb-4 animate-pulse">
            <RefreshCw className="text-rose-500" size={32} />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">No more profiles!</h2>
        <p className="text-gray-500">Check back later for more AI matches.</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* Background Card (Next) */}
      {nextProfile && (
        <div className="absolute inset-0 p-4 h-full w-full flex items-center justify-center scale-95 opacity-50 translate-y-4">
           <div className="relative w-full h-full max-h-[600px] rounded-3xl overflow-hidden shadow-xl bg-gray-200">
             <img src={nextProfile.imageUrl} className="w-full h-full object-cover" alt="" />
           </div>
        </div>
      )}

      {/* Foreground Card (Current) */}
      <Card
        key={currentProfile.id}
        profile={currentProfile}
        onSwipeRight={() => swipeRight(currentProfile)}
        onSwipeLeft={swipeLeft}
        active={true}
      />
      
      {/* Controls (Optional visual cues) */}
      <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-6 pointer-events-none">
         {/* These are just visual since swipe is the main interaction, but good for UX */}
      </div>
    </div>
  );
};
