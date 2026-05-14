// Client-safe constant: which action slugs currently have a handler wired up.
// Imported by both the server-side handler-registry and the client-side
// ActionWorkbench so the UI knows whether to enable the run button.

export const HANDLER_SLUGS = [
  'text-summarizer',
  'clean-messy-text',
  'product-description-generator',
  'translate-improve-text',
] as const;

export type HandlerSlug = (typeof HANDLER_SLUGS)[number];

export const hasHandler = (slug: string): boolean => {
  return (HANDLER_SLUGS as readonly string[]).includes(slug);
};
