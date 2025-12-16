import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, Settings, Edit2, MapPin, Briefcase } from 'lucide-react';

export const Profile = () => {
  const { signOut, profile } = useAuth();

  return (
    <div className="h-full overflow-y-auto bg-gray-50 pb-20">
      {/* Header / Cover */}
      <div className="relative h-48 bg-gradient-to-tr from-rose-400 to-orange-300">
        <div className="absolute -bottom-12 left-0 right-0 flex justify-center">
          <div className="w-32 h-32 rounded-full p-1 bg-white shadow-lg">
            <img 
              src={profile?.image_url || "https://api.dicebear.com/7.x/avataaars/svg?seed=User"} 
              alt="Profile" 
              className="w-full h-full rounded-full object-cover bg-gray-100" 
            />
            <button className="absolute bottom-2 right-2 bg-rose-500 text-white p-2 rounded-full shadow-md hover:bg-rose-600 transition-colors">
              <Edit2 size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mt-16 px-6 flex flex-col items-center text-center">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          {profile?.name}, {profile?.age}
        </h2>
        <p className="text-gray-500 text-sm mb-6 flex items-center gap-1">
           <MapPin size={14} /> London, UK
        </p>

        {/* Stats Row (Visual only) */}
        <div className="flex w-full max-w-xs justify-between border-y border-gray-200 py-4 mb-6">
            <div className="flex flex-col items-center w-1/3 border-r border-gray-100">
                <span className="font-bold text-lg text-gray-900">85%</span>
                <span className="text-xs text-gray-400 uppercase tracking-wide">Match Rate</span>
            </div>
            <div className="flex flex-col items-center w-1/3 border-r border-gray-100">
                <span className="font-bold text-lg text-gray-900">12</span>
                <span className="text-xs text-gray-400 uppercase tracking-wide">Matches</span>
            </div>
            <div className="flex flex-col items-center w-1/3">
                <span className="font-bold text-lg text-gray-900">342</span>
                <span className="text-xs text-gray-400 uppercase tracking-wide">Likes</span>
            </div>
        </div>

        {/* Bio Section */}
        <div className="w-full text-left mb-8">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-2">About Me</h3>
            <p className="text-gray-600 text-sm leading-relaxed bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
                {profile?.bio || "No bio yet. Tap to add one!"}
            </p>
        </div>

        {/* Details Section */}
        <div className="w-full text-left mb-8">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-2">Details</h3>
            <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1.5 bg-white border border-gray-200 rounded-full text-xs font-medium text-gray-600 flex items-center gap-1">
                    <Briefcase size={12} /> {profile?.gender === 'male' ? 'Male' : profile?.gender === 'female' ? 'Female' : 'Non-binary'}
                </span>
                <span className="px-3 py-1.5 bg-white border border-gray-200 rounded-full text-xs font-medium text-gray-600 flex items-center gap-1">
                    <Settings size={12} /> Looking for: {profile?.looking_for}
                </span>
            </div>
        </div>

        {/* Actions */}
        <button 
          type="button"
          onClick={() => signOut()}
          className="w-full py-4 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition-colors flex items-center justify-center gap-2 mb-4 cursor-pointer active:scale-[0.98]"
        >
          <LogOut size={18} />
          Sign Out
        </button>
        
        <p className="text-xs text-gray-300 pb-4">Version 1.0.0 • LoveAI</p>
      </div>
    </div>
  );
};
