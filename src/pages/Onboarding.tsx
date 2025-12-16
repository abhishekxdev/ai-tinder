import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { User, Heart, Camera, ChevronRight, Loader2, RefreshCw } from 'lucide-react';
import { cn } from '../lib/utils';

const STEPS = [
  { id: 'basic', title: 'About You', icon: User },
  { id: 'preference', title: 'Preferences', icon: Heart },
  { id: 'photo', title: 'Profile Photo', icon: Camera },
];

export const Onboarding = () => {
  const { user, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: 'male',
    looking_for: 'female',
    bio: '',
    image_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${Math.random()}`,
  });

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      handleSubmit();
    }
  };

  const handleSubmit = async () => {
    if (!user) return;
    setLoading(true);

    try {
      // Changed from .insert() to .upsert() to handle re-submissions or existing partial records gracefully
      const { error } = await supabase.from('profiles').upsert({
        id: user.id,
        name: formData.name,
        age: parseInt(formData.age),
        gender: formData.gender,
        looking_for: formData.looking_for,
        bio: formData.bio,
        image_url: formData.image_url,
      });

      if (error) throw error;

      await refreshProfile();
      navigate('/');
    } catch (error) {
      console.error('Error creating profile:', error);
      alert('Failed to create profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const regenerateAvatar = () => {
    setFormData(prev => ({
      ...prev,
      image_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${Math.random()}`
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Progress Bar */}
      <div className="bg-white pt-12 pb-4 px-6 shadow-sm">
        <div className="flex justify-between mb-2">
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            const isActive = idx === currentStep;
            const isCompleted = idx < currentStep;
            
            return (
              <div key={step.id} className="flex flex-col items-center gap-1">
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-300",
                  isActive ? "bg-rose-500 text-white shadow-lg shadow-rose-500/30" : 
                  isCompleted ? "bg-rose-100 text-rose-500" : "bg-gray-100 text-gray-400"
                )}>
                  <Icon size={20} />
                </div>
                <span className={cn("text-xs font-medium", isActive ? "text-rose-500" : "text-gray-400")}>
                  {step.title}
                </span>
              </div>
            );
          })}
        </div>
        <div className="h-1 bg-gray-100 rounded-full mt-4 overflow-hidden">
          <div 
            className="h-full bg-rose-500 transition-all duration-500 ease-out"
            style={{ width: `${((currentStep + 1) / STEPS.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Form Content */}
      <div className="flex-1 p-6 flex flex-col max-w-md mx-auto w-full">
        <div className="flex-1">
          {currentStep === 0 && (
            <div className="space-y-6 animate-in slide-in-from-right duration-300">
              <h2 className="text-2xl font-bold text-gray-900">Let's get to know you</h2>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">First Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full bg-white border border-gray-200 rounded-xl p-4 focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 outline-none"
                  placeholder="e.g. Alex"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Age</label>
                <input
                  type="number"
                  value={formData.age}
                  onChange={e => setFormData({...formData, age: e.target.value})}
                  className="w-full bg-white border border-gray-200 rounded-xl p-4 focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 outline-none"
                  placeholder="25"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Gender</label>
                <div className="grid grid-cols-3 gap-3">
                  {['Male', 'Female', 'Other'].map(g => (
                    <button
                      key={g}
                      onClick={() => setFormData({...formData, gender: g.toLowerCase()})}
                      className={cn(
                        "p-3 rounded-xl border text-sm font-medium transition-all",
                        formData.gender === g.toLowerCase()
                          ? "border-rose-500 bg-rose-50 text-rose-500"
                          : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                      )}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {currentStep === 1 && (
            <div className="space-y-6 animate-in slide-in-from-right duration-300">
              <h2 className="text-2xl font-bold text-gray-900">Who are you looking for?</h2>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">I'm interested in</label>
                <div className="grid grid-cols-3 gap-3">
                  {['Men', 'Women', 'Everyone'].map(g => (
                    <button
                      key={g}
                      onClick={() => setFormData({...formData, looking_for: g.toLowerCase()})}
                      className={cn(
                        "p-3 rounded-xl border text-sm font-medium transition-all",
                        formData.looking_for === g.toLowerCase()
                          ? "border-rose-500 bg-rose-50 text-rose-500"
                          : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                      )}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Bio</label>
                <textarea
                  value={formData.bio}
                  onChange={e => setFormData({...formData, bio: e.target.value})}
                  className="w-full h-32 bg-white border border-gray-200 rounded-xl p-4 focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 outline-none resize-none"
                  placeholder="Tell us a bit about yourself..."
                />
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-6 animate-in slide-in-from-right duration-300">
              <h2 className="text-2xl font-bold text-gray-900">Add a photo</h2>
              <p className="text-gray-500">Choose an avatar or enter an image URL.</p>

              <div className="flex flex-col items-center gap-6 py-4">
                <div className="relative w-40 h-40 rounded-full border-4 border-white shadow-xl overflow-hidden bg-gray-100">
                  <img src={formData.image_url} alt="Avatar" className="w-full h-full object-cover" />
                </div>
                
                <button 
                  onClick={regenerateAvatar}
                  className="flex items-center gap-2 text-rose-500 font-medium hover:text-rose-600"
                >
                  <RefreshCw size={18} />
                  Generate Random Avatar
                </button>

                <div className="w-full relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-200"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-gray-50 text-gray-500">Or use image URL</span>
                  </div>
                </div>

                <input
                  type="url"
                  value={formData.image_url}
                  onChange={e => setFormData({...formData, image_url: e.target.value})}
                  className="w-full bg-white border border-gray-200 rounded-xl p-4 text-sm focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 outline-none"
                  placeholder="https://example.com/photo.jpg"
                />
              </div>
            </div>
          )}
        </div>

        <button
          onClick={handleNext}
          disabled={loading || (currentStep === 0 && !formData.name)}
          className="w-full bg-gradient-to-r from-rose-500 to-orange-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-rose-500/30 hover:shadow-rose-500/40 active:scale-[0.98] transition-all flex items-center justify-center gap-2 mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <Loader2 className="animate-spin" size={20} />
          ) : (
            <>
              {currentStep === STEPS.length - 1 ? 'Complete Profile' : 'Continue'}
              <ChevronRight size={20} />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
