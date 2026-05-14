# Action Handlers

This directory will contain the real server-side implementation of each action.

Each handler is responsible for:

- Validating its input
- Calling whatever it needs (npm libraries, AI APIs, file processing)
- Charging credits via the credits service
- Returning a typed result

## Conventions

One file per action, named `<slug>.handler.ts`. Each file exports a single async function whose
name matches the slug in camelCase, e.g.:

```ts
// text-summarizer.handler.ts
export const textSummarizerHandler = async (input: TextSummarizerInput): Promise<TextSummarizerResult> => {
  // ...
};
```

Handlers are registered in `../action-registry.ts` once they exist so the runner can dispatch
to the correct one by slug.

## Planned handlers

- `text-summarizer.handler.ts`
- `clean-messy-text.handler.ts`
- `translate-improve-text.handler.ts`
- `image-compressor.handler.ts`
- `image-text-extractor.handler.ts`
- `pdf-summarizer.handler.ts`
- `pdf-to-images.handler.ts`
- `product-description-generator.handler.ts`

> Nothing in this folder is wired up yet — handlers will be added in a later step.
