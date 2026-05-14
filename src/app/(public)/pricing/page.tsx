import type { Metadata } from 'next';
import Link from 'next/link';
import { Badge } from '@/components/ui/Badge/Badge';
import { Button } from '@/components/ui/Button/Button';
import { fetchActiveCreditPackages } from '@/features/billing/credit-packages-db';
import { formatNumber, formatPrice } from '@/lib/utils/format';
import './pricing.css';

export const metadata: Metadata = {
  title: 'מחירים',
  description: 'משלמים רק על הפעולות שמריצים. רוכשים בננות בחבילות שמתאימות לקצב העבודה שלכם.',
};

const PricingPage = async () => {
  const packages = await fetchActiveCreditPackages();
  const highlightIndex = packages.length > 1 ? 1 : 0;

  return (
    <div className="pricing">
      <header className="pricing__header">
        <Badge tone="banana">בננות</Badge>
        <h1 className="pricing__title">משלמים רק על מה שמריצים.</h1>
        <p className="pricing__lede">
          הבננות לא פגות תוקף. כל פעולה מציגה את העלות שלה מראש. רוכשים חבילה, מריצים פעולות,
          וטוענים מחדש מתי שרוצים — זה כל המודל.
        </p>
      </header>

      <ul className="pricing__grid">
        {packages.map((pack, index) => {
          const highlight = index === highlightIndex;
          return (
            <li
              className={`pricing__pack${highlight ? ' pricing__pack--highlight' : ''}`}
              key={pack.id}
            >
              <div className="pricing__pack-head">
                <span className="pricing__pack-name">{pack.displayName}</span>
                {highlight ? <Badge tone="primary">הפופולרית</Badge> : null}
              </div>

              <div className="pricing__pack-amount">
                <span className="pricing__pack-price">
                  {formatPrice(pack.priceCents, pack.currency)}
                </span>
                <span className="pricing__pack-credits">
                  {formatNumber(pack.credits)} בננות
                </span>
              </div>

              <Link className="pricing__pack-cta" href="/signup">
                <Button variant={highlight ? 'primary' : 'secondary'} size="md" fullWidth>
                  התחל עם {pack.displayName}
                </Button>
              </Link>
            </li>
          );
        })}
      </ul>

      <section className="pricing__faq">
        <h2 className="pricing__faq-title">שאלות נפוצות</h2>
        <div className="pricing__faq-grid">
          <div className="pricing__faq-item">
            <h3>הבננות פגות תוקף?</h3>
            <p>לא. ברגע שרכשתם, הן יושבות ביתרה עד שתבחרו לנצל אותן.</p>
          </div>
          <div className="pricing__faq-item">
            <h3>זה בונה תהליכים?</h3>
            <p>לא. זה קטלוג מובחר של פעולות קטנות וממוקדות. בוחרים אחת, מריצים, מקבלים תוצאה.</p>
          </div>
          <div className="pricing__faq-item">
            <h3>אפשר להריץ פעולות בכמות?</h3>
            <p>הרצה בכמות נמצאת על מפת הדרכים. בינתיים ההרצות הבודדות הן הליבה.</p>
          </div>
          <div className="pricing__faq-item">
            <h3>מה עם החזר על הרצה שנכשלה?</h3>
            <p>אם הקוף נכשל אצלנו, הבננות מוחזרות אוטומטית.</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PricingPage;
