import type { ActionConfig } from '@/features/actions/action-types';
import { ActionCard } from '@/components/actions/ActionCard/ActionCard';
import './ActionGrid.css';

interface ActionGridProps {
  actions: readonly ActionConfig[];
}

export const ActionGrid = ({ actions }: ActionGridProps) => {
  return (
    <ul className="action-grid">
      {actions.map((action) => (
        <li className="action-grid__item" key={action.slug}>
          <ActionCard action={action} />
        </li>
      ))}
    </ul>
  );
};
