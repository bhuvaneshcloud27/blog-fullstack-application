function formatDate(value) {
  if (!value) return 'Not available';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not available';
  return new Intl.DateTimeFormat(undefined, {
    day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit',
  }).format(date);
}

export default function PostDetailsModal({ open, post, loading, error, onClose, onEdit }) {
  if (!open) return null;

  return (
    <div className="modal-backdrop-custom" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && !loading && onClose()}>
      <section className="modal-card details-modal" role="dialog" aria-modal="true" aria-labelledby="details-modal-title">
        <div className="modal-card-header">
          <div>
            <p className="eyebrow mb-1">POST DETAILS</p>
            <h2 id="details-modal-title" className="h4 mb-0">{loading ? 'Loading post…' : post?.title || 'Post details'}</h2>
          </div>
          <button type="button" className="close modal-close" aria-label="Close" onClick={onClose}>
            <span aria-hidden="true">&times;</span>
          </button>
        </div>

        <div className="modal-card-body">
          {loading ? (
            <div className="details-loading"><div className="spinner-border spinner-border-sm text-primary" role="status" /><span>Loading post details…</span></div>
          ) : error ? (
            <div className="alert alert-danger mb-0" role="alert">{error}</div>
          ) : post ? (
            <>
              <div className="details-meta-row">
                <span className={`status-pill ${post.published ? 'status-pill--published' : 'status-pill--draft'}`}>
                  <span className="status-pill-dot" />{post.published ? 'Published' : 'Draft'}
                </span>
                <span className="post-id">POST #{post.id}</span>
              </div>
              <div className="details-author">By <strong>{post.author}</strong></div>
              <div className="details-dates">
                <span>Created: {formatDate(post.createdAt)}</span>
                <span>Updated: {formatDate(post.updatedAt)}</span>
              </div>
              <div className="details-content">{post.content}</div>
            </>
          ) : null}
        </div>

        {!loading && post && !error && (
          <div className="modal-card-footer">
            <button type="button" className="btn btn-light" onClick={onClose}>Close</button>
            <button type="button" className="btn btn-primary px-4" onClick={() => onEdit(post)}>Edit post</button>
          </div>
        )}
      </section>
    </div>
  );
}
