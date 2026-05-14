import Link from 'next/link';
import { ActionGrid } from '@/components/actions/ActionGrid/ActionGrid';
import { Badge } from '@/components/ui/Badge/Badge';
import { Button } from '@/components/ui/Button/Button';
import { getAvailableActions } from '@/features/actions/action-registry';
import './landing.css';

const LandingPage = () => {
  const featured = getAvailableActions().slice(0, 6);

  return (
    <div className="landing">
      <section className="landing__hero">
        <div className="landing__hero-meta">
          <Badge tone="primary" size="md">
            MonkeyDo · מאנקי דו
          </Badge>
        </div>

        <h1 className="landing__title">
          אתה בוחר.
          <br />
          <span className="landing__title-accent">הקוף עושה.</span>
        </h1>

        <p className="landing__lede">
          פעולות חכמות מוכנות להפעלה — טקסט, מסמכים, תמונות ו-AI. משלמים בבננות, רק על מה שמריצים.
          בלי בוני תהליכים, בלי קוד דבק, בלי מנוי חודשי.
        </p>

        <div className="landing__cta">
          <Link href="/signup">
            <Button variant="primary" size="lg">
              50 בננות חינם בהרשמה
            </Button>
          </Link>
          <Link href="/pricing">
            <Button variant="secondary" size="lg">
              צפה במחירים
            </Button>
          </Link>
        </div>

        <dl className="landing__hero-stats">
          <div className="landing__hero-stat">
            <dt className="landing__hero-stat-label">פעולות זמינות</dt>
            <dd className="landing__hero-stat-value">{getAvailableActions().length}</dd>
          </div>
          <div className="landing__hero-stat">
            <dt className="landing__hero-stat-label">בננות מתנה לפתיחה</dt>
            <dd className="landing__hero-stat-value">50</dd>
          </div>
          <div className="landing__hero-stat">
            <dt className="landing__hero-stat-label">מנוי חודשי</dt>
            <dd className="landing__hero-stat-value">0₪</dd>
          </div>
        </dl>
      </section>

      <section className="landing__steps">
        <ul className="landing__pillars">
          <li className="landing__pillar">
            <span className="landing__pillar-num">01</span>
            <span className="landing__pillar-title">בחר פעולה</span>
            <span className="landing__pillar-desc">
              קטלוג מובחר של כלים קטנים ושימושיים — לא בונה תהליכים.
            </span>
          </li>
          <li className="landing__pillar">
            <span className="landing__pillar-num">02</span>
            <span className="landing__pillar-title">ספק קלט</span>
            <span className="landing__pillar-desc">
              הדבק טקסט, העלה קובץ או הזן כתובת URL. זה כל הסיפור.
            </span>
          </li>
          <li className="landing__pillar">
            <span className="landing__pillar-num">03</span>
            <span className="landing__pillar-title">שלם בבננות</span>
            <span className="landing__pillar-desc">
              משלמים רק על מה שמריצים. בלי מנויים, בלי הפתעות.
            </span>
          </li>
        </ul>
      </section>

      <section className="landing__catalog">
        <div className="landing__catalog-head">
          <div>
            <h2 className="landing__section-title">קטלוג מובחר</h2>
            <p className="landing__section-lede">
              כל פעולה נבנית ישירות בתוך MonkeyDo — בלי Make, Zapier או n8n באמצע.
            </p>
          </div>
          <Link className="landing__catalog-link" href="/actions">
            לכל הפעולות ←
          </Link>
        </div>

        <ActionGrid actions={featured} />
      </section>
    </div>
  );
};

export default LandingPage;
