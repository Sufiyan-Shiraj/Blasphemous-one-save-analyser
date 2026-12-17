export default function StaticCatalogReference({ title, items = [], detailsData }) {
  return (
    <details className="seo-index-details">
      <summary>
        Full Indexable {title} Directory ({items.length} entries)
      </summary>
      <ul className="seo-index-list">
        {items.map((item) => {
          const d = (detailsData && detailsData[item.name]) || (detailsData?.Data && detailsData.Data[item.name]) || {};
          return (
            <li key={item.id || item.name}>
              <strong>{item.name}</strong>
              {d.location ? ` — ${d.location}` : ''}
              {d.effect ? `: ${d.effect}` : ''}
            </li>
          );
        })}
      </ul>
    </details>
  );
}
