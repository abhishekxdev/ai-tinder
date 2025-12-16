// Kling official image2video endpoint (Singapore region example)
const KLING_IMAGE2VIDEO_URL =
  process.env.KLING_UPSTREAM_URL ||
  'https://api-singapore.klingai.com/v1/videos/image2video';

export const handler = async (event: any) => {
  // CORS preflight
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
      body: '',
    };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: 'Method Not Allowed',
    };
  }

  const apiKey = process.env.KLING_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 500,
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({ error: 'KLING_API_KEY is not configured' }),
    };
  }

  try {
    const body = JSON.parse(event.body || '{}');
    const { imageUrl, prompt, duration_seconds = 5 } = body;

    if (!imageUrl || !prompt) {
      return {
        statusCode: 400,
        headers: { 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({ error: 'imageUrl and prompt are required' }),
      };
    }
    // Call Kling image2video endpoint directly
    const upstreamResp = await fetch(KLING_IMAGE2VIDEO_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model_name: 'kling-v1',
        mode: 'pro',
        duration: String(duration_seconds),
        image: imageUrl,
        prompt,
        // simple defaults; masks / cfg_scale / audio optional
        cfg_scale: 0.5,
      }),
    });

    const text = await upstreamResp.text();

    if (!upstreamResp.ok) {
      console.error('Kling upstream error', upstreamResp.status, text);
      return {
        statusCode: upstreamResp.status,
        headers: { 'Access-Control-Allow-Origin': '*' },
        body: text,
      };
    }
    // We don't know exact response shape; just forward it and let frontend pick fields.
    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json',
      },
      body: text,
    };
  } catch (error: any) {
    console.error('kling-proxy error', error);
    return {
      statusCode: 500,
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({ error: 'kling-proxy failed', details: String(error) }),
    };
  }
};


