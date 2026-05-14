import { ACTIONS } from './actions.config';
import type { ActionConfig, ActionCategory } from './action-types';
import type { Slug } from '@/types/common';

export const getAllActions = (): readonly ActionConfig[] => {
  return ACTIONS;
};

export const getAvailableActions = (): readonly ActionConfig[] => {
  return ACTIONS.filter((action) => action.status === 'available');
};

export const getComingSoonActions = (): readonly ActionConfig[] => {
  return ACTIONS.filter((action) => action.status === 'coming-soon');
};

export const getActionBySlug = (slug: Slug): ActionConfig | undefined => {
  return ACTIONS.find((action) => action.slug === slug);
};

export const getActionsByCategory = (category: ActionCategory): readonly ActionConfig[] => {
  return ACTIONS.filter((action) => action.category === category);
};
