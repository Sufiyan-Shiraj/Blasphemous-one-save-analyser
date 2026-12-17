import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAllGuideSlugs, getGuideBySlug } from '../../data/guidesData';
import { getSiteUrl } from '../../lib/siteConfig';

export function generateStaticParams() {
  return getAllGuideSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) return { title: 'Guide Not Found' };
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: `/guides/${guide.slug}` },
  };
}

export default async function GuideDetailPage({ params }) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) notFound();

  const siteUrl = getSiteUrl();
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Hub', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Guides', item: `${siteUrl}/guides` },
      { '@type': 'ListItem', position: 3, name: guide.title, item: `${siteUrl}/guides/${guide.slug}` },
    ],
  };

  return (
    <>
      <div className="background-overlay"></div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c'),
        }}
      />

      <div className="guides-shell">
        <nav className="guide-breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Hub</Link> / <Link href="/guides">Guides</Link> / <span>{guide.title}</span>
        </nav>

        <header style={{ marginBottom: '22px' }}>
          <h1>{guide.title}</h1>
          <p className="subtitle">{guide.countLabel}</p>
          <p style={{ color: '#d6c8ae', maxWidth: '820px', margin: '10px auto 16px', textAlign: 'center', lineHeight: 1.55 }}>
            {guide.intro}
          </p>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href={guide.trackerPath} className="action-gold-btn">Open Interactive Checklist</Link>
            <Link href="/map" className="action-gold-btn">Open Map Explorer</Link>
          </div>
        </header>

        <div className="guide-table-wrap">
          <table className="guide-table">
            <thead>
              <tr>
                <th>Entry</th>
                <th>Area / Location</th>
                <th>Details &amp; Notes</th>
                <th>Completion / Map</th>
              </tr>
            </thead>
            <tbody>
              {guide.rows.map((r) => (
                <tr key={r.id}>
                  <td>
                    <strong style={{ color: '#e3c16f' }}>{r.name}</strong>
                    {r.tags?.includes('ng-plus') && <span className="tag ng-plus">NG+</span>}
                    {r.tags?.includes('dlc') && <span className="tag">DLC</span>}
                    {r.missable && <span className="tag missable-badge">Missable</span>}
                  </td>
                  <td style={{ color: '#d6c8ae' }}>{r.subtitle}</td>
                  <td style={{ color: '#b8aa92' }}>
                    {r.details}
                    {r.missable && (
                      <div style={{ color: '#e6a095', fontSize: '0.85rem', marginTop: '4px' }}>
                        <strong>Warning:</strong> {r.missable}
                      </div>
                    )}
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    {r.weightPct > 0 && <span className="tag pct-badge">+{r.weightPct}%</span>}
                    {r.coords && (
                      <Link href={`/map?x=${r.coords.x}&y=${r.coords.y}`} className="mini-map-link" style={{ marginLeft: '6px' }}>
                        [{r.coords.x}, {r.coords.y}]
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
