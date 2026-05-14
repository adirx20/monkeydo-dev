// MonkeyDo · per-action UI metadata
// ----------------------------------------------------------------------------
// Static, UI-only helper copy for the single action page. Keyed by action
// slug. This module is intentionally pure data + a lookup function so it can
// be imported from both server and client without pulling in any side
// effects.
//
// IMPORTANT: this metadata is presentational only.
//   • It is NOT used by the credit ledger.
//   • It is NOT used by validation or rate-limit checks.
//   • It is NOT consumed by the OpenAI handlers.
//   • Loading a sample input from here costs 0 bananas — there is no server
//     interaction; the runner just fills its textarea with `sampleInput`.
//
// If a slug has no entry here, callers must fall back to existing behavior
// (the page already renders without metadata).

export interface ActionUIMetadata {
  whatItDoes: string;
  whatToEnter: string;
  whatYouGet: string;
  estimatedTimeLabel: string;
  resultTypeLabel: string;
  sampleInput?: string;
  sampleOutput?: string;
}

const METADATA: Record<string, ActionUIMetadata> = {
  'text-summarizer': {
    whatItDoes: 'מסכם טקסט ארוך לנקודות ברורות שקל לקרוא ולהעביר הלאה.',
    whatToEnter:
      'הדבק טקסט ארוך, מאמר, הודעה, סיכום שיחה או תוכן שצריך לקצר.',
    whatYouGet: 'סיכום מסודר בעברית עם הנקודות החשובות ביותר.',
    estimatedTimeLabel: 'כ-10 שניות',
    resultTypeLabel: 'סיכום מוכן להעתקה',
    sampleInput:
      'בפגישה שערכנו ביום ראשון דנו בתוכנית המכירות לרבעון הבא. הוסכם להגדיל את התקציב השיווקי ב-15% ולהפנות את עיקר המשאבים לקמפיינים דיגיטליים. בנוסף, סוכם להוסיף שני נציגי מכירות חדשים עד סוף החודש, ולעדכן את אתר החברה כדי לשפר את חוויית הלקוח. הוחלט להעלות דוח התקדמות שבועי בכל יום שני, ולסקור את היעדים מחדש בעוד חודש.',
    sampleOutput: [
      'כותרת:',
      'תוכנית מכירות לרבעון הבא',
      '',
      'סיכום:',
      'התקבלו החלטות מרכזיות לחיזוק המכירות והשיווק — הגדלת תקציב, גיוס נציגים, שיפור האתר ומעקב שבועי.',
      '',
      'נקודות עיקריות:',
      '- תקציב שיווק יגדל ב-15% עם דגש על דיגיטל.',
      '- שני נציגי מכירות חדשים יצטרפו עד סוף החודש.',
      '- אתר החברה יעודכן לשיפור חוויית הלקוח.',
      '- דוח התקדמות שבועי יתפרסם כל יום שני.',
      '- בחינה מחודשת של היעדים תתבצע בעוד חודש.',
    ].join('\n'),
  },

  'clean-messy-text': {
    whatItDoes: 'הופך טקסט מבולגן, לא מסודר או כתוב מהר לנוסח ברור ומקצועי.',
    whatToEnter: 'הדבק הודעה, הערות, טיוטה או טקסט שצריך לסדר.',
    whatYouGet: 'גרסה נקייה, ברורה ומכובדת שאפשר לשלוח או לפרסם.',
    estimatedTimeLabel: 'כ-8 שניות',
    resultTypeLabel: 'טקסט מסודר לשימוש',
    sampleInput:
      'היי   רציתי לעדכן אותך לגבי ההזמנה,, ההזמנה אמורה להגיע   ביום שלישי הקרוב אם זה בסדר... אני לא בטוח לגבי השעה   אבל ננסה לתאם מראש  תודה רבה!!!',
    sampleOutput: [
      'היי,',
      '',
      'רציתי לעדכן אותך לגבי ההזמנה. היא אמורה להגיע ביום שלישי הקרוב, אם זה מתאים לך.',
      'השעה המדויקת עוד לא ברורה, אבל ננסה לתאם מראש.',
      '',
      'תודה רבה!',
    ].join('\n'),
  },

  'product-description-generator': {
    whatItDoes: 'יוצר תיאור מוצר מכירתי וברור מתוך פרטים בסיסיים.',
    whatToEnter:
      'הכנס שם מוצר, למי הוא מתאים, יתרונות מרכזיים וכל פרט חשוב.',
    whatYouGet: 'תיאור מוצר מוכן לחנות, עמוד נחיתה או פרסום.',
    estimatedTimeLabel: 'כ-12 שניות',
    resultTypeLabel: 'תיאור מוצר מכירתי',
    sampleInput:
      'כיסא משרדי ארגונומי. מתאים לעבודה ממושכת מהבית. יש מנגנון גובה ותמיכת גב מתכווננת, רשת נושמת בגב, מתאים גם לאנשים גבוהים. צבע שחור.',
    sampleOutput: [
      'שם המוצר:',
      'כיסא משרדי ארגונומי לעבודה ממושכת',
      '',
      'תיאור קצר:',
      'כיסא שתוכנן במיוחד לשעות ארוכות מול המחשב, עם תמיכת גב מתכווננת ורשת נושמת ששומרת על נוחות לאורך כל היום.',
      '',
      'יתרונות מרכזיים:',
      '- מנגנון גובה שמתאים לכל סוגי השולחנות.',
      '- תמיכת גב מתכווננת שמתאימה לכל מבנה גוף.',
      '- רשת נושמת בגב למניעת חום מצטבר.',
      '',
      'טקסט מכירתי:',
      'הגיע הזמן לעבוד בנוחות אמיתית — הזמן את הכיסא ותרגיש את ההבדל מהיום הראשון.',
    ].join('\n'),
  },

  'translate-improve-text': {
    whatItDoes: 'מתרגם ומשפר טקסט כך שיישמע טבעי, ברור ומקצועי יותר.',
    whatToEnter:
      'הדבק טקסט בעברית או באנגלית שצריך לתרגם, לשפר או ללטש.',
    whatYouGet: 'גרסה משופרת וברורה יותר שמתאימה לשליחה או פרסום.',
    estimatedTimeLabel: 'כ-10 שניות',
    resultTypeLabel: 'טקסט מתורגם ומשופר',
    sampleInput:
      'We need to schedule a meeting next week. אני זמין ביום שלישי או ביום רביעי, please confirm what works for you.',
    sampleOutput: [
      'תרגום לעברית:',
      'עלינו לתאם פגישה בשבוע הבא. אני זמין ביום שלישי או ביום רביעי, נא לאשר מה מתאים לך.',
      '',
      'גרסה משופרת:',
      'נשמח לתאם פגישה בשבוע הבא. אני זמין ביום שלישי או ברביעי — מה נוח לך יותר?',
      '',
      'ניסוח מקצועי:',
      'אבקש לתאם פגישה במהלך השבוע הבא. אשמח לבחור עמך מועד מבין יום שלישי או יום רביעי.',
    ].join('\n'),
  },
};

export const getActionUIMetadata = (slug: string): ActionUIMetadata | null => {
  return METADATA[slug] ?? null;
};
