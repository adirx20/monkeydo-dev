import type { ActionHandler } from './action-handler.types';
import { generateTextWithOpenAI } from '@/lib/openai/openai.service';

const SYSTEM_PROMPT = `You are a careful, faithful summarizer for a Hebrew-first SaaS called MonkeyDo.
Always answer in Hebrew, even if the user's text is in another language.
Do not invent facts — stay grounded in the user's text.

Output the summary using exactly this structure (Hebrew labels, no preface, no closing remarks):

כותרת:
<קצרה, עד 8 מילים>

סיכום:
<2-4 משפטים>

נקודות עיקריות:
- <נקודה 1>
- <נקודה 2>
- <נקודה 3>
(אפשר עד 5 נקודות סך הכול. אם אין מספיק חומר, החזר פחות.)

Return only the structure above. Do not add anything else.`;

export const textSummarizerHandler: ActionHandler = async ({ text }) => {
  const cleaned = text.trim();
  if (!cleaned) {
    return { success: false, error: 'אין טקסט לסיכום.' };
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
      console.warn('[text-summarizer] OpenAI failed');
    }
    throw err;
  }
};
