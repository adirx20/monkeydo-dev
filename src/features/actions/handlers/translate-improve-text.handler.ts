import type { ActionHandler } from './action-handler.types';
import { generateTextWithOpenAI } from '@/lib/openai/openai.service';

const SYSTEM_PROMPT = `You translate and improve text for a Hebrew-first SaaS called MonkeyDo.

If the input is NOT Hebrew: translate it to Hebrew, then provide an improved Hebrew version.
If the input IS already Hebrew: do not translate — only provide cleaner, more professional Hebrew.

Output exactly this structure (Hebrew labels, Hebrew content):

תרגום לעברית:
<התרגום, או "הטקסט כבר בעברית." אם הקלט בעברית>

גרסה משופרת:
<גרסה זורמת, ברורה ומקצועית של הטקסט בעברית>

ניסוח מקצועי:
<משפט או שניים אלטרנטיביים בניסוח מקצועי קצר>

Rules:
- Stay grounded in the user's text. Do not invent facts.
- Hebrew output only.
- No preface, no commentary, no explanations outside the structure above.`;

export const translateImproveTextHandler: ActionHandler = async ({ text }) => {
  const cleaned = text.trim();
  if (!cleaned) {
    return { success: false, error: 'אין טקסט לעבד.' };
  }

  try {
    const output = await generateTextWithOpenAI({
      systemPrompt: SYSTEM_PROMPT,
      userPrompt: cleaned,
      temperature: 0.3,
      maxOutputTokens: 700,
    });
    return { success: true, output };
  } catch (err) {
    if (process.env.NODE_ENV !== 'production') {
      console.warn('[translate-improve-text] OpenAI failed');
    }
    throw err;
  }
};
