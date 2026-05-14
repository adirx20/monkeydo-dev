// Server-side handler dispatch. Maps an action slug to its async handler.
// Imported by the runAction server action.

import type { ActionHandler } from './action-handler.types';
import { HANDLER_SLUGS, type HandlerSlug } from './handler-slugs';

import { textSummarizerHandler } from './text-summarizer.handler';
import { cleanMessyTextHandler } from './clean-messy-text.handler';
import { productDescriptionGeneratorHandler } from './product-description-generator.handler';
import { translateImproveTextHandler } from './translate-improve-text.handler';

const HANDLERS: Record<HandlerSlug, ActionHandler> = {
  'text-summarizer': textSummarizerHandler,
  'clean-messy-text': cleanMessyTextHandler,
  'product-description-generator': productDescriptionGeneratorHandler,
  'translate-improve-text': translateImproveTextHandler,
};

export const getHandler = (slug: string): ActionHandler | null => {
  if ((HANDLER_SLUGS as readonly string[]).includes(slug)) {
    return HANDLERS[slug as HandlerSlug];
  }
  return null;
};
