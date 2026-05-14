import type { Slug } from '@/types/common';

export type ActionStatus = 'available' | 'coming-soon' | 'disabled';

export type ActionCategory = 'text' | 'pdf' | 'image' | 'ai' | 'translate';

export type ActionInputType =
  | 'text'
  | 'file'
  | 'file-pdf'
  | 'file-image'
  | 'file-any'
  | 'url';

export type ActionOutputType =
  | 'text'
  | 'file'
  | 'file-zip'
  | 'file-image'
  | 'file-pdf'
  | 'json';

export interface ActionConfig {
  slug: Slug;
  name: string;
  description: string;
  category: ActionCategory;
  creditCost: number;
  status: ActionStatus;
  inputType: ActionInputType;
  outputType: ActionOutputType;
  displayName: string;
  displayDescription: string;
  displayCategory: string;
}
