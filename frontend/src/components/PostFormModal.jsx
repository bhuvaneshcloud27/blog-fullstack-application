import { useEffect, useState } from 'react';

const EMPTY_FORM = { title: '', content: '', author: '', published: false };

export default function PostFormModal({ open, post, busy, error, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (open) {
      setForm(post
        ? {
            title: post.title || '',
            content: post.content || '',
            author: post.author || '',
            published: Boolean(post.published),
          }
        : EMPTY_FORM);
      setLocalError('');
    }
  }, [open, post]);

  if (!open) return null;

  function updateField(event) {
    const { name, value, checked, type } = event.target;
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
  }

  async function submit(event) {
    event.preventDefault();
    setLocalError('');
    if (!form.title.trim() || !form.content.trim() || !form.author.trim()) {
      setLocalError('Title, content and author are required.');
      return;
    }
    await onSave({
      title: form.title.trim(),
      content: form.content.trim(),
      author: form.author.trim(),
      published: form.published,
    });
  }

  return (
    <div className="modal-backdrop-custom" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && !busy && onClose()}>
      <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="post-modal-title">
        <div className="modal-card-header">
          <div>
            <p className="eyebrow mb-1">BLOG POST</p>
            <h2 id="post-modal-title" className="h4 mb-0">{post ? 'Edit post' : 'Create a post'}</h2>
          </div>
          <button type="button" className="close modal-close" aria-label="Close" onClick={onClose} disabled={busy}>
            <span aria-hidden="true">&times;</span>
          </button>
        </div>

        <form onSubmit={submit}>
          <div className="modal-card-body">
            {(localError || error) && <div className="alert alert-danger py-2" role="alert">{localError || error}</div>}
            <div className="form-group">
              <label htmlFor="post-title">Title <span className="text-danger">*</span></label>
              <input id="post-title" name="title" className="form-control" value={form.title} onChange={updateField} maxLength={150} required autoFocus />
              <small className="form-text text-muted text-right">{form.title.length}/150</small>
            </div>
            <div className="form-group">
              <label htmlFor="post-author">Author <span className="text-danger">*</span></label>
              <input id="post-author" name="author" className="form-control" value={form.author} onChange={updateField} maxLength={100} required />
            </div>
            <div className="form-group">
              <label htmlFor="post-content">Content <span className="text-danger">*</span></label>
              <textarea id="post-content" name="content" className="form-control" rows="7" value={form.content} onChange={updateField} maxLength={20000} required />
              <small className="form-text text-muted text-right">{form.content.length.toLocaleString()}/20,000</small>
            </div>
            <div className="custom-control custom-checkbox">
              <input id="post-published" name="published" type="checkbox" className="custom-control-input" checked={form.published} onChange={updateField} />
              <label className="custom-control-label" htmlFor="post-published">Publish this post</label>
            </div>
          </div>

          <div className="modal-card-footer">
            <button type="button" className="btn btn-light" onClick={onClose} disabled={busy}>Cancel</button>
            <button type="submit" className="btn btn-primary px-4" disabled={busy}>
              {busy ? 'Saving…' : post ? 'Save changes' : 'Create post'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
