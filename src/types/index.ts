export interface Profile {
  id: string;
  name: string;
  age: number;
  bio: string;
  job: string;
  imageUrl: string;
  interests: string[];
  personalityPrompt: string; // Hidden prompt for the AI
}

export interface UserProfile {
  id: string;
  name: string;
  age: number;
  gender: string;
  looking_for: string;
  bio: string;
  image_url: string;
}

export interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: number;
  type: 'text' | 'video' | 'image';
  videoThumbnail?: string; // URL for the generated "video" frame
  imageUrls?: string[]; // Inline images for AI-generated outfits
  videoUrl?: string; // Data URL or remote URL for generated video
}

export interface Match extends Profile {
  matchedAt: number;
  lastMessage?: string;
  chatHistory: Message[];
}
