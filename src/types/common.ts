export type Slug = string;

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error';

export interface Timestamps {
  createdAt: string;
  updatedAt: string;
}
