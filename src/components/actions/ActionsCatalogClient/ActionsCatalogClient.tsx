'use client';

import { useId, useMemo, useState } from 'react';
import { ActionCard } from '@/components/actions/ActionCard/ActionCard';
import { EmptyState } from '@/components/ui/EmptyState/EmptyState';
import { getActionUIMetadata } from '@/features/actions/action-ui-metadata';
import type { ActionConfig } from '@/features/actions/action-types';
import './ActionsCatalogClient.css';

interface ActionsCatalogClientProps {
  actions: readonly ActionConfig[];
}

interface CategoryGroup {
  category: string;
  items: ActionConfig[];
}

const FALLBACK_CATEGORY = 'כלים חכמים';

const buildHaystack = (action: ActionConfig): string => {
  const meta = getActionUIMetadata(action.slug);
  return [
    action.displayName,
    action.displayDescription,
    action.displayCategory,
    action.name,
    action.description,
    action.category,
    meta?.resultTypeLabel ?? '',
    meta?.estimatedTimeLabel ?? '',
    meta?.whatItDoes ?? '',
    meta?.whatToEnter ?? '',
    meta?.whatYouGet ?? '',
  ]
    .join(' ')
    .toLowerCase();
};

const uniqueOrderedCategories = (
  actions: readonly ActionConfig[],
): readonly string[] => {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const action of actions) {
    const category = action.displayCategory || FALLBACK_CATEGORY;
    if (!seen.has(category)) {
      seen.add(category);
      result.push(category);
    }
  }
  return result;
};

const groupByCategory = (
  actions: readonly ActionConfig[],
  order: readonly string[],
): readonly CategoryGroup[] => {
  const buckets = new Map<string, ActionConfig[]>();
  for (const action of actions) {
    const key = action.displayCategory || FALLBACK_CATEGORY;
    const bucket = buckets.get(key) ?? [];
    bucket.push(action);
    buckets.set(key, bucket);
  }
  return order
    .filter((category) => buckets.has(category))
    .map((category) => ({ category, items: buckets.get(category) ?? [] }));
};

export const ActionsCatalogClient = ({ actions }: ActionsCatalogClientProps) => {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const searchId = useId();

  const categories = useMemo(() => uniqueOrderedCategories(actions), [actions]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return actions.filter((action) => {
      if (selectedCategory && action.displayCategory !== selectedCategory) {
        return false;
      }
      if (!normalized) return true;
      return buildHaystack(action).includes(normalized);
    });
  }, [actions, query, selectedCategory]);

  const groups = useMemo(() => groupByCategory(filtered, categories), [filtered, categories]);

  const hasResults = filtered.length > 0;
  const totalAvailable = actions.length;
  const showingAll = filtered.length === totalAvailable && !query.trim();

  return (
    <div className="actions-catalog__controls" aria-label="חיפוש וסינון פעולות">
      <div className="actions-catalog__search">
        <label className="actions-catalog__search-label" htmlFor={searchId}>
          חיפוש
        </label>
        <input
          className="actions-catalog__search-input"
          id={searchId}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="חפש פעולה, תוצאה או קטגוריה..."
          aria-label="חיפוש פעולות לפי שם, תיאור או קטגוריה"
          autoComplete="off"
        />
      </div>

      <div className="actions-catalog__chips" role="group" aria-label="סינון לפי קטגוריה">
        <button
          className={`actions-catalog__chip${
            selectedCategory === null ? ' actions-catalog__chip--active' : ''
          }`}
          type="button"
          aria-pressed={selectedCategory === null}
          onClick={() => setSelectedCategory(null)}
        >
          הכול
          <span className="actions-catalog__chip-count" aria-hidden="true">
            {totalAvailable}
          </span>
        </button>
        {categories.map((category) => {
          const count = actions.filter((a) => a.displayCategory === category).length;
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              className={`actions-catalog__chip${
                active ? ' actions-catalog__chip--active' : ''
              }`}
              type="button"
              aria-pressed={active}
              onClick={() => setSelectedCategory(active ? null : category)}
            >
              {category}
              <span className="actions-catalog__chip-count" aria-hidden="true">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div
        className="actions-catalog__status"
        role="status"
        aria-live="polite"
      >
        {showingAll
          ? `${totalAvailable} פעולות זמינות`
          : `${filtered.length} תוצאות`}
      </div>

      {hasResults ? (
        <div className="actions-catalog__groups">
          {groups.map((group) => (
            <section
              className="actions-catalog__category-section"
              key={group.category}
              aria-label={group.category}
            >
              <header className="actions-catalog__category-header">
                <h2 className="actions-catalog__category-title">{group.category}</h2>
                <span
                  className="actions-catalog__category-count"
                  aria-hidden="true"
                >
                  {group.items.length}
                </span>
              </header>
              <ul className="actions-catalog__grid">
                {group.items.map((action) => (
                  <li className="actions-catalog__grid-item" key={action.slug}>
                    <ActionCard action={action} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <div className="actions-catalog__empty">
          <EmptyState
            icon={<span aria-hidden="true">◇</span>}
            title="לא מצאנו פעולה מתאימה."
            description="נסה לחפש במילים אחרות או בחר 'הכול' כדי לראות את כל הפעולות."
          />
        </div>
      )}
    </div>
  );
};
