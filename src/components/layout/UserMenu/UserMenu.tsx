import { logoutAction } from '@/features/auth/actions';
import { getCurrentUser } from '@/features/auth/session';
import './UserMenu.css';

const initialFromEmail = (email: string | null): string => {
  if (!email) return '?';
  const ch = email.trim().charAt(0);
  return ch ? ch.toUpperCase() : '?';
};

export const UserMenu = async () => {
  const user = await getCurrentUser();

  if (!user) {
    return null;
  }

  const email = user.email ?? '';
  const initial = initialFromEmail(email);

  return (
    <div className="user-menu">
      <div className="user-menu__chip" aria-label="משתמש מחובר">
        <span className="user-menu__avatar" aria-hidden="true">
          {initial}
        </span>
        <span className="user-menu__meta">
          <span className="user-menu__email" title={email}>
            {email || 'משתמש'}
          </span>
          <span className="user-menu__role">משתמש מחובר</span>
        </span>
      </div>

      <form action={logoutAction}>
        <button className="user-menu__logout" type="submit">
          התנתקות
        </button>
      </form>
    </div>
  );
};
