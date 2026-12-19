import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

// Server-only key. Set GEMINI_API_KEY (or GOOGLE_API_KEY) in Vercel's
// environment variables; never commit it.
const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;

if (!apiKey) {
  console.warn('GEMINI_API_KEY is not set. Outfit generation will not work.');
}

export const ai = genkit({
  plugins: [googleAI({apiKey})],
  model: googleAI.model('gemini-2.5-flash'),
});

export {googleAI};
