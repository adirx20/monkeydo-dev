// Shared shapes for the demo (and later, real) action handlers.

export interface ActionHandlerInput {
  text: string;
}

export type ActionHandlerResult =
  | { success: true; output: string }
  | { success: false; error: string };

export type ActionHandler = (input: ActionHandlerInput) => Promise<ActionHandlerResult>;

export interface RunActionInput {
  actionSlug: string;
  userInput: string;
}

export type RunActionResult =
  | { success: true; runId: string; output: string }
  | { success: false; error: string };
