function formatDate(value) {
  if (!value) return 'Date unavailable';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date unavailable';
  return new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}

export default function PostCard({ post, onView, onEdit, onDelete }) {
  const excerpt = post.content?.length > 220 ? `${post.content.slice(0, 220).trimEnd()}…` : post.content;

  return (
    <article className="post-card h-100">
      <div className="post-card-topline">
        <span className={`status-pill ${post.published ? 'status-pill--published' : 'status-pill--draft'}`}>
          <span className="status-pill-dot" />{post.published ? 'Published' : 'Draft'}
        </span>
        <span className="post-id">POST #{post.id}</span>
      </div>
      <h2 className="post-title">{post.title}</h2>
      <p className="post-excerpt">{excerpt || 'No content provided.'}</p>
      <div className="post-meta">
        <span className="author-avatar" aria-hidden="true">{(post.author || '?').trim().charAt(0).toUpperCase()}</span>
        <div className="post-author-date">
          <strong>{post.author || 'Unknown author'}</strong>
          <small>Created {formatDate(post.createdAt)}</small>
        </div>
      </div>
      <div className="post-actions">
        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => onView(post)}>View</button>
        <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => onEdit(post)}>Edit post</button>
        <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => onDelete(post)}>Delete</button>
      </div>
    </article>
  );
}
