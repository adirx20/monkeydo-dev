import type { Metadata } from 'next';
import { Button } from '@/components/ui/Button/Button';
import '../page-header.css';
import './settings.css';

export const metadata: Metadata = {
  title: 'הגדרות',
};

const SettingsPage = () => {
  return (
    <div className="settings">
      <header className="page-header">
        <span className="page-header__eyebrow">חשבון</span>
        <div className="page-header__row">
          <h1 className="page-header__title">הגדרות</h1>
        </div>
        <p className="page-header__lede">
          פרופיל, העדפות ובקרות ברמת החשבון. ההגדרות יחוברו לאחר השלמת ההזדהות.
        </p>
      </header>

      <section className="settings__group">
        <div className="settings__group-head">
          <h2 className="settings__group-title">פרופיל</h2>
          <p className="settings__group-meta">כך תופיע בתוך המרכז.</p>
        </div>
        <div className="settings__form">
          <label className="settings__field">
            <span className="settings__label">שם תצוגה</span>
            <input
              className="settings__input"
              type="text"
              defaultValue="adirx20"
              disabled
            />
          </label>
          <label className="settings__field">
            <span className="settings__label">אימייל</span>
            <input
              className="settings__input"
              type="email"
              defaultValue="adirx20@example.com"
              disabled
            />
          </label>
          <div className="settings__actions">
            <Button variant="primary" size="md" disabled>
              שמור שינויים
            </Button>
          </div>
        </div>
      </section>

      <section className="settings__group">
        <div className="settings__group-head">
          <h2 className="settings__group-title">התראות</h2>
          <p className="settings__group-meta">מתי נשלח אליך מייל.</p>
        </div>
        <div className="settings__toggles">
          <div className="settings__toggle">
            <div>
              <span className="settings__toggle-title">אזהרת יתרה נמוכה</span>
              <span className="settings__toggle-desc">
                שלח לי מייל כאשר היתרה יורדת מתחת ל-20 בננות.
              </span>
            </div>
            <span className="settings__toggle-switch" aria-hidden="true">
              <span className="settings__toggle-knob" />
            </span>
          </div>
          <div className="settings__toggle">
            <div>
              <span className="settings__toggle-title">פעולות חדשות</span>
              <span className="settings__toggle-desc">
                שלח לי מייל קצר כשפעולה חדשה מצטרפת לקטלוג.
              </span>
            </div>
            <span
              className="settings__toggle-switch settings__toggle-switch--off"
              aria-hidden="true"
            >
              <span className="settings__toggle-knob" />
            </span>
          </div>
        </div>
      </section>

      <section className="settings__group settings__group--danger">
        <div className="settings__group-head">
          <h2 className="settings__group-title">אזור מסוכן</h2>
          <p className="settings__group-meta">
            פעולות בלתי הפיכות. נוסיף אישורי בטיחות לפני שהן יתאפשרו בפועל.
          </p>
        </div>
        <div className="settings__actions">
          <Button variant="danger" size="md" disabled>
            מחיקת חשבון
          </Button>
        </div>
      </section>
    </div>
  );
};

export default SettingsPage;
