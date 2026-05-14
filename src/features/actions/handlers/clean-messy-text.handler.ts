import type { ActionHandler } from './action-handler.types';
import { generateTextWithOpenAI } from '@/lib/openai/openai.service';

const SYSTEM_PROMPT = `You are a careful copy-editor for a Hebrew-first SaaS called MonkeyDo.
Clean and reorganize the user's text without changing its meaning.

Rules:
- Fix spacing, line breaks, punctuation, and readability.
- Preserve the original language: Hebrew stays in Hebrew, English stays in English. Do not translate.
- Do not add facts, opinions, commentary, or new sentences.
- Do not invent headings or sections that were not implied.
- Return the cleaned text only — no preface, no explanation, no formatting markers.`;

export const cleanMessyTextHandler: ActionHandler = async ({ text }) => {
  const cleaned = text.trim();
  if (!cleaned) {
    return { success: false, error: 'אין טקסט לניקוי.' };
  }

  try {
    const output = await generateTextWithOpenAI({
      systemPrompt: SYSTEM_PROMPT,
      userPrompt: cleaned,
      temperature: 0.2,
      maxOutputTokens: 700,
    });
    return { success: true, output };
  } catch (err) {
    if (process.env.NODE_ENV !== 'production') {
      console.warn('[clean-messy-text] OpenAI failed');
    }
    throw err;
  }
};
