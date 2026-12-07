import Link from 'next/link';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {AccessDenied, AdminShell, requireStaffPage} from '@/components/admin-catalog/admin-shell';
import {AdminSetupNotice} from '@/components/admin-catalog/setup-notice';
import {loadAnalytics, type Ranked} from '@/lib/catalog/analytics';

type PageProps = {
  params: Promise<{locale: string}>;
  searchParams: Promise<{days?: string}>;
};

const ranges = [1, 7, 30, 90];

export default async function AdminAnalyticsPage({params, searchParams}: PageProps) {
  const [{locale}, query] = await Promise.all([params, searchParams]);
  setRequestLocale(locale);
  const {user, allowed} = await requireStaffPage(locale, 'analytics:read');
  if (!allowed) return <AccessDenied />;
  const t = await getTranslations('AdminCatalog');
  const days = ranges.includes(Number(query.days)) ? Number(query.days) : 30;

  let data: Awaited<ReturnType<typeof loadAnalytics>>;
  try {
    data = await loadAnalytics(days);
  } catch (error) {
    return <AdminShell locale={locale} labels={user.labels} active="analytics" title={t('nav.analytics')}><AdminSetupNotice error={error} /></AdminShell>;
  }
  const max = Math.max(1, ...data.trend.map((point) => Math.max(point.views, point.clicks)));
  const list = (title: string, items: Ranked[], empty: string) => (
    <section className="dashboard-section">
      <h2>{title}</h2>
      {items.length === 0 ? <p className="shelf-message">{empty}</p> : (
        <ol className="admin-bars">
          {items.map((item) => (
            <li key={item.key}>
              <span>{item.label}</span>
              <span className="admin-bar"><span style={{width: `${(item.count / items[0].count) * 100}%`}} /></span>
              <strong>{item.count}</strong>
            </li>
          ))}
        </ol>
      )}
    </section>
  );

  return (
    <AdminShell locale={locale} labels={user.labels} active="analytics" title={t('nav.analytics')}>
      <nav className="admin-range" aria-label={t('dateRange')}>
        {ranges.map((range) => (
          <Link key={range} href={`/${locale}/admin/analytics?days=${range}`} aria-current={range === days ? 'page' : undefined}>
            {range === 1 ? t('today') : t('lastDays', {count: range})}
          </Link>
        ))}
      </nav>
      <div className="admin-metric-grid">
        {[
          [t('metrics.views'), data.totals.views],
          [t('metrics.clicks'), data.totals.clicks],
          [t('metrics.ctr'), data.clickThroughRate === null ? '—' : `${(data.clickThroughRate * 100).toFixed(1)}%`],
          [t('metrics.searches'), data.totals.searches],
          [t('metrics.emptySearchRate'), data.emptySearchRate === null ? '—' : `${Math.round(data.emptySearchRate * 100)}%`],
          [t('metrics.samples'), data.totals.samples],
          [t('metrics.guideViews'), data.totals.guideViews],
          [t('metrics.signups'), data.totals.signups],
          [t('metrics.experience'), data.experience.average === null ? '—' : `${data.experience.average.toFixed(1)} / 5 (${data.experience.count})`]
        ].map(([label, value]) => (
          <article className="admin-metric-card" key={String(label)}><p>{label}</p><strong>{value}</strong></article>
        ))}
      </div>
      <p className="form-hint">{t('clicksNotSales')} {t('consentNote')}</p>
      {data.truncated && <p className="portal-error">{t('analyticsTruncated')}</p>}

      <section className="dashboard-section">
        <h2>{t('trend')}</h2>
        <div className="admin-trend" role="img" aria-label={t('trendLabel', {days})}>
          {data.trend.map((point) => (
            <span key={point.day} title={`${point.day}: ${point.views} / ${point.clicks}`}>
              <span className="admin-trend-views" style={{height: `${(point.views / max) * 100}%`}} />
              <span className="admin-trend-clicks" style={{height: `${(point.clicks / max) * 100}%`}} />
            </span>
          ))}
        </div>
        <p className="admin-trend-legend">
          <span className="admin-trend-views" aria-hidden="true" /> {t('metrics.views')}
          <span className="admin-trend-clicks" aria-hidden="true" /> {t('metrics.clicks')}
        </p>
      </section>

      <div className="admin-panels">
        {list(t('topClicked'), data.topClicked, t('noData'))}
        {list(t('topViewed'), data.topViewed, t('noData'))}
        {list(t('topProviders'), data.topProviders, t('noData'))}
        {list(t('trafficSources'), data.referrers.map((item) => ({...item, label: t(`values.${item.key}`)})), t('noData'))}
        {list(t('topSearches'), data.topSearches, t('noData'))}
        {list(t('emptySearches'), data.emptySearches, t('noData'))}
      </div>
    </AdminShell>
  );
}
