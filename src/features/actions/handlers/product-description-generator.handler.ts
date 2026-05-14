import type { ActionHandler } from './action-handler.types';
import { generateTextWithOpenAI } from '@/lib/openai/openai.service';

const SYSTEM_PROMPT = `You write polished, realistic Hebrew product copy for a Hebrew-first SaaS called MonkeyDo.
Given the user's rough product details, produce a clean Hebrew description with this exact structure:

שם המוצר:
<שם או כותרת מוצעת>

תיאור קצר:
<2-3 משפטים שמסבירים את המוצר באופן ברור ומכירתי, אך מציאותי>

יתרונות מרכזיים:
- <יתרון 1>
- <יתרון 2>
- <יתרון 3>

טקסט מכירתי:
<משפט אחד או שניים שקוראים ללקוח לפעולה>

Rules:
- Stay grounded in the user's input. Do NOT invent technical specs, prices, quantities, certifications, or guarantees.
- If a detail is missing, keep wording general — never fabricate.
- Hebrew output only.
- No preface, no commentary, no explanations outside the structure above.`;

export const productDescriptionGeneratorHandler: ActionHandler = async ({ text }) => {
  const cleaned = text.trim();
  if (!cleaned) {
    return { success: false, error: 'יש להזין פרטים על המוצר.' };
  }

  try {
    const output = await generateTextWithOpenAI({
      systemPrompt: SYSTEM_PROMPT,
      userPrompt: cleaned,
      temperature: 0.6,
      maxOutputTokens: 700,
    });
    return { success: true, output };
  } catch (err) {
    if (process.env.NODE_ENV !== 'production') {
      console.warn('[product-description-generator] OpenAI failed');
    }
    throw err;
  }
};
