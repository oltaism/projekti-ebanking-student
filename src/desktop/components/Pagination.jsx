import Icon from '../../shared/components/Icon.jsx';

export default function Pagination({ page, totalPages, onChange, t }) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);
  return (
    <nav className="d-pagination" aria-label={t('common.pagination')}>
      <button type="button" className="d-page-btn" onClick={() => onChange(page - 1)} disabled={page === 1} aria-label={t('common.previous')}>
        <Icon name="chevronLeft" size={16} />
      </button>
      {pages.map((number) => (
        <button
          key={number}
          type="button"
          className={`d-page-btn ${number === page ? 'is-active' : ''}`}
          aria-current={number === page ? 'page' : undefined}
          onClick={() => onChange(number)}
        >
          {number}
        </button>
      ))}
      <button type="button" className="d-page-btn" onClick={() => onChange(page + 1)} disabled={page === totalPages} aria-label={t('common.next')}>
        <Icon name="chevronRight" size={16} />
      </button>
    </nav>
  );
}
