import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Profile, Match, Message } from '../types';
import { generateProfiles } from '../services/mockData';
import { generateOutfitVariants, generateTextResponse, generateVideoFromImage } from '../services/ai';
import { generateUUID } from '../lib/utils';
import { useAuth } from './AuthContext';

interface AppContextType {
  profiles: Profile[];
  matches: Match[];
  currentProfileIndex: number;
  swipeRight: (profile: Profile) => void;
  swipeLeft: () => void;
  sendMessage: (matchId: string, text: string) => void;
  isTyping: Record<string, boolean>; // matchId -> boolean
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const { profile: userProfile } = useAuth();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [currentProfileIndex, setCurrentProfileIndex] = useState(0);
  const [isTyping, setIsTyping] = useState<Record<string, boolean>>({});

  // Regenerate profiles when user preference changes
  useEffect(() => {
    const preference = userProfile?.looking_for || 'everyone';
    setProfiles(generateProfiles(20, preference));
    // Reset index so user sees new stack from top
    setCurrentProfileIndex(0);
  }, [userProfile?.looking_for]);

  const swipeRight = (profile: Profile) => {
    const newMatch: Match = {
      ...profile,
      matchedAt: Date.now(),
      chatHistory: [],
    };
    setMatches((prev) => [newMatch, ...prev]);
    setCurrentProfileIndex((prev) => prev + 1);
  };

  const swipeLeft = () => {
    setCurrentProfileIndex((prev) => prev + 1);
  };

  const sanitizeAiText = (text: string, wantsVideo: boolean, wantsPhoto: boolean) => {
    const banned = /\b(memo|approval|executive|signature|submission|permission|submit)\b/i;
    if (banned.test(text)) {
      if (wantsVideo) return "Got it. Sending a quick video now.";
      if (wantsPhoto) return "Sure, sending the looks now.";
      return "Got it.";
    }
    return text;
  };

  const sendMessage = async (matchId: string, text: string) => {
    // 1. Add User Message
    const userMsg: Message = {
      id: generateUUID(),
      sender: 'user',
      text,
      timestamp: Date.now(),
      type: 'text',
    };

    setMatches((prevMatches) =>
      prevMatches.map((m) =>
        m.id === matchId
          ? { ...m, chatHistory: [...m.chatHistory, userMsg], lastMessage: text }
          : m
      )
    );

    // 2. Trigger AI Response
    setIsTyping((prev) => ({ ...prev, [matchId]: true }));

    const match = matches.find((m) => m.id === matchId);
    if (!match) {
      setIsTyping((prev) => ({ ...prev, [matchId]: false }));
      return;
    }

    // Get fresh history including the new message
    const currentHistory = [...match.chatHistory, userMsg];
    const lowerText = text.toLowerCase();
    const wantsPhoto =
      /\b(photo|picture|pic|selfie)\b/.test(lowerText) ||
      (/\boutfit\b/.test(lowerText) && /\bsee\b/.test(lowerText));
    const wantsVideo = /\bvideo\b/.test(lowerText);
    const outfitPrompt =
      text ||
      'Show a few casual and fun outfits that match a dating app vibe. Make sure the face stays identical.';
    const videoScript =
      'Say hi and a quick compliment with a natural smile while the camera gently pans.';

    try {
      // 3. Generate Text
      const rawAiText = await generateTextResponse(match, currentHistory);
      const aiText = sanitizeAiText(rawAiText, wantsVideo, wantsPhoto);
      
      const aiMsg: Message = {
        id: generateUUID(),
        sender: 'ai',
        text: aiText,
        timestamp: Date.now(),
        type: 'text',
      };

      setMatches((prevMatches) =>
        prevMatches.map((m) =>
          m.id === matchId
            ? { ...m, chatHistory: [...m.chatHistory, aiMsg], lastMessage: aiText }
            : m
        )
      );

      // 4. Optional image generation when user asks for photos/outfits
      if (wantsPhoto && match.imageUrl) {
        const images = await generateOutfitVariants(match.imageUrl, outfitPrompt);

        if (images.length > 0) {
          const aiImageMsg: Message = {
            id: generateUUID(),
            sender: 'ai',
            text: '',
            timestamp: Date.now(),
            type: 'image',
            imageUrls: images,
          };

          setMatches((prevMatches) =>
            prevMatches.map((m) =>
              m.id === matchId
                ? { ...m, chatHistory: [...m.chatHistory, aiImageMsg], lastMessage: aiImageMsg.text }
                : m
            )
          );
        }
      }

      // 5. Optional video generation when user asks for a video
      if (wantsVideo && match.imageUrl) {
        const videoUrl = await generateVideoFromImage(match.imageUrl, videoScript);
        if (videoUrl) {
          const aiVideoMsg: Message = {
            id: generateUUID(),
            sender: 'ai',
            text: '',
            timestamp: Date.now(),
            type: 'video',
            videoUrl,
          };

          setMatches((prevMatches) =>
            prevMatches.map((m) =>
              m.id === matchId
                ? { ...m, chatHistory: [...m.chatHistory, aiVideoMsg], lastMessage: aiVideoMsg.text }
                : m
            )
          );
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsTyping((prev) => ({ ...prev, [matchId]: false }));
    }
  };

  return (
    <AppContext.Provider
      value={{
        profiles,
        matches,
        currentProfileIndex,
        swipeRight,
        swipeLeft,
        sendMessage,
        isTyping,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
