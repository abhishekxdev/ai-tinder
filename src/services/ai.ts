import { Message, Profile } from '../types';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const isMockMode = !API_KEY || API_KEY === "YOUR_API_KEY";
// Frontend talks to our Netlify proxy, which hides the real Kling/Atlas key & URL
const KLING_PROXY_URL = import.meta.env.VITE_KLING_API_URL || '/.netlify/functions/kling-proxy';

// Helper to encode ArrayBuffer to base64
const bufferToBase64 = (buffer: ArrayBuffer) => {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

// Helper to call Gemini API
async function callGemini(payload: any, model: string = 'gemini-2.5-flash') {
  if (isMockMode) {
    console.warn("Gemini API Key is missing. Using Mock Mode.");
    // Simulate network delay for realism
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return {
      candidates: [{
        content: { 
          parts: [{ 
            text: "I'm a mock AI because the API key is missing. Add VITE_GEMINI_API_KEY to .env to chat for real! 😉" 
          }] 
        }
      }]
    };
  }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error?.message || 'Failed to fetch from Gemini');
  }

  return response.json();
}

export const generateTextResponse = async (
  profile: Profile,
  history: Message[]
): Promise<string> => {
  // Take last 7 messages for context
  const recentHistory = history.slice(-7).map(msg => ({
    role: msg.sender === 'user' ? 'user' : 'model',
    parts: [{ text: msg.text }]
  }));

  const systemPrompt = {
    role: 'user',
    parts: [{
      text: `System Instruction: ${profile.personalityPrompt}.
You are a real human girl chatting on a dating app, not an AI assistant. 
Always reply in first person as this girl, with natural, flirty, feminine, warm texting style.
Keep replies short, playful, and conversational like WhatsApp/iMessage.
Never mention that you are AI, a bot, a model, or anything technical.
Never ask for approvals, signatures, memos, submissions, or executive permission.
If the user asks for photos or videos, acknowledge or play along; do not block or redirect.
Do not use asterisks (*) or markdown formatting. Do not describe actions (like *smiles*).
Respond only with the spoken text.`
    }]
  };

  const payload = {
    contents: [systemPrompt, ...recentHistory]
  };

  try {
    const data = await callGemini(payload, 'gemini-2.5-flash');
    let text = data.candidates?.[0]?.content?.parts?.[0]?.text || "Hey there! 😉";
    
    // Clean up any stray asterisks just in case
    text = text.replace(/\*/g, '').trim();
    
    return text;
  } catch (error) {
    console.error("AI Text Gen Error:", error);
    return "Sorry, I got distracted looking at your profile. What did you say? 😉";
  }
};

export const generateVideoThumbnail = async (
  profile: Profile,
  contextText: string
): Promise<string | null> => {
  if (isMockMode) return null;

  // Simulating "NanoBanana Pro" (Gemini Image Gen)
  // We ask for a selfie of the person reacting to the conversation
  
  const prompt = `A realistic selfie photo of a ${profile.age} year old ${profile.job} named ${profile.name}. 
  They are looking at the camera. Expression: reacting to "${contextText}". 
  High quality, photorealistic, social media style.`;

  const payload = {
    contents: [{ parts: [{ text: prompt }] }]
  };

  try {
    // Using the image model as specified in integration docs
    const data = await callGemini(payload, 'gemini-2.5-flash-image');
    // Gemini returns base64 in inlineData usually, or we might need to adjust based on specific response shape for images
    
    const base64Image = data.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    
    if (base64Image) {
      return `data:image/jpeg;base64,${base64Image}`;
    }
    
    // Fallback if the model returns a different structure or fails
    return null; 
  } catch (error) {
    console.error("AI Image Gen Error:", error);
    return null;
  }
};

/**
 * Generate a short video variation from a still image with a tiny script.
 */
export const generateVideoFromImage = async (
  imageUrl: string,
  scriptPrompt: string
): Promise<string | null> => {
  // Prefer Kling proxy when configured
  if (KLING_PROXY_URL) {
    try {
      // Ensure absolute image URL for AtlasCloud
      const absoluteImageUrl =
        imageUrl.startsWith('http')
          ? imageUrl
          : `${window.location.origin}${imageUrl}`;

      const klingResponse = await fetch(KLING_PROXY_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          imageUrl: absoluteImageUrl,
          prompt: scriptPrompt,
          duration_seconds: 5,
        }),
      });

      if (!klingResponse.ok) {
        console.error('Kling video error status', klingResponse.status);
        const errText = await klingResponse.text();
        console.error(errText);
        return null;
      }

      const klingData = await klingResponse.json();
      // Try a few common response shapes; adjust once you see real payload
      const videoUrl =
        klingData?.videoUrl ||
        klingData?.video_url ||
        klingData?.data?.video_url ||
        klingData?.data?.url ||
        klingData?.data?.outputs?.[0] ||
        null;
      return videoUrl;
    } catch (error) {
      console.error("Kling Video Gen Error:", error);
      // fall through to Gemini attempt
    }
  }

  if (isMockMode) return null;

  try {
    const imageBuffer = await fetch(imageUrl).then((res) => res.arrayBuffer());
    const base64Image = bufferToBase64(imageBuffer);

    const payload = {
      contents: [
        {
          parts: [
            { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
            {
              text: `Create a very short social video (3-5s) using this person's face. Use this micro script: ${scriptPrompt}. Keep the look consistent.`,
            },
          ],
        },
      ],
    };

    // Fallback to a supported model; Veo is not available on v1beta generateContent
    const videoModel = 'gemini-2.0-flash';
    const data = await callGemini(payload, videoModel);
    const maybeVideo = data.candidates
      ?.flatMap((c: any) => c?.content?.parts || [])
      ?.find((p: any) => p.inlineData && p.inlineData.mimeType?.includes('video'));

    const videoB64 = maybeVideo?.inlineData?.data;
    const videoMime = maybeVideo?.inlineData?.mimeType || 'video/mp4';

    if (videoB64) {
      return `data:${videoMime};base64,${videoB64}`;
    }

    return null;
  } catch (error) {
    console.error("AI Video Gen Error:", error);
    return null;
  }
};

/**
 * Generate alternate outfit photos for a profile while keeping the same face.
 * This reuses the match's existing profile image as the reference.
 */
export const generateOutfitVariants = async (
  imageUrl: string,
  outfitPrompt: string
): Promise<string[]> => {
  if (isMockMode) return [];

  try {
    const imageBuffer = await fetch(imageUrl).then((res) => res.arrayBuffer());
    const base64Image = bufferToBase64(imageBuffer);

    const payload = {
      contents: [
        {
          parts: [
            { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
            {
              text: `Keep the same person and face. Change outfit only. ${outfitPrompt}. Realistic, social-media friendly portrait.`,
            },
          ],
        },
      ],
    };

    const data = await callGemini(payload, 'gemini-2.5-flash-image');
    const candidates = data.candidates ?? [];

    return candidates
      .map((c: any) => c?.content?.parts?.find((p: any) => p.inlineData)?.inlineData?.data)
      .filter(Boolean)
      .map((b64: string) => `data:image/jpeg;base64,${b64}`);
  } catch (error) {
    console.error("AI Outfit Variant Error:", error);
    return [];
  }
};
