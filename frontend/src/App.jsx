import { useCallback, useEffect, useMemo, useState } from 'react';
import { blogApi } from './api/blogApi.js';
import HealthStatus from './components/HealthStatus.jsx';
import PostCard from './components/PostCard.jsx';
import PostDetailsModal from './components/PostDetailsModal.jsx';
import PostFormModal from './components/PostFormModal.jsx';

const PAGE_SIZE = 6;

function getErrorMessage(error) {
  if (error?.status === 400) return `Please check the form: ${error.message}`;
  if (error?.status === 404) return 'This post no longer exists. Refresh the list and try again.';
  return error?.message || 'Something went wrong. Please try again.';
}

export default function App() {
  const [pageData, setPageData] = useState(null);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');
  const [pageError, setPageError] = useState('');
  const [notice, setNotice] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsPost, setDetailsPost] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState('');

  const loadPosts = useCallback(async (pageNumber) => {
    setLoading(true);
    setPageError('');
    try {
      const result = await blogApi.getPosts({ page: pageNumber, size: PAGE_SIZE });
      setPageData(result);
      setPage(pageNumber);
    } catch (error) {
      setPageError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPosts(0);
  }, [loadPosts]); // Initial load only; pagination is triggered by the page buttons.

  const posts = pageData?.content || [];
  const filteredPosts = useMemo(() => {
    const normalized = search.trim().toLowerCase();
    if (!normalized) return posts;
    return posts.filter((post) =>
      [post.title, post.author, post.content].some((value) => value?.toLowerCase().includes(normalized)),
    );
  }, [posts, search]);

  async function openDetails(post) {
    setDetailsPost(post);
    setDetailsOpen(true);
    setDetailsLoading(true);
    setDetailsError('');
    try {
      const result = await blogApi.getPost(post.id);
      setDetailsPost(result);
    } catch (error) {
      setDetailsError(getErrorMessage(error));
    } finally {
      setDetailsLoading(false);
    }
  }

  function openCreateModal() {
    setEditingPost(null);
    setModalError('');
    setModalOpen(true);
  }

  function openEditModal(post) {
    setEditingPost(post);
    setModalError('');
    setModalOpen(true);
  }

  async function savePost(formValues) {
    setSaving(true);
    setNotice('');
    try {
      if (editingPost) {
        await blogApi.updatePost(editingPost.id, formValues);
        setNotice('Your changes have been saved.');
      } else {
        await blogApi.createPost(formValues);
        setPage(0);
        setNotice('Your new post has been created.');
      }
      setModalOpen(false);
      setEditingPost(null);
      await loadPosts(editingPost ? page : 0);
    } catch (error) {
      setModalError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  async function deletePost(post) {
    const confirmed = window.confirm(`Delete “${post.title}”? This action cannot be undone.`);
    if (!confirmed) return;

    setNotice('');
    try {
      await blogApi.deletePost(post.id);
      setNotice(`“${post.title}” was deleted.`);
      const nextPage = posts.length === 1 && page > 0 ? page - 1 : page;
      await loadPosts(nextPage);
    } catch (error) {
      setPageError(getErrorMessage(error));
    }
  }

  const totalPosts = pageData?.totalElements ?? 0;
  const totalPages = pageData?.totalPages ?? 0;
  const publishedCountOnPage = posts.filter((post) => post.published).length;
  const draftCountOnPage = posts.length - publishedCountOnPage;

  return (
    <div className="app-shell">
      <nav className="navbar navbar-expand-lg navbar-light top-nav">
        <div className="container app-container">
          <a className="navbar-brand brand-mark" href="#top" aria-label="Blog Studio home">
            <span className="brand-icon">B</span>
            <span>blog<span className="brand-light">studio</span></span>
          </a>
          <div className="ml-auto d-flex align-items-center">
            <span className="nav-caption d-none d-sm-inline">Spring Boot Blog API</span>
            <span className="nav-divider d-none d-sm-inline" />
            <HealthStatus />
          </div>
        </div>
      </nav>

      <main id="top" className="container app-container main-content">
        <section className="page-heading">
          <div>
            <p className="eyebrow">CONTENT WORKSPACE</p>
            <h1>Manage your blog</h1>
            <p className="page-subtitle">Create, edit and organise your posts in one place.</p>
          </div>
          <button type="button" className="btn btn-primary create-button" onClick={openCreateModal}>
            <span className="plus-sign" aria-hidden="true">+</span> New post
          </button>
        </section>

        {pageError && (
          <div className="alert alert-danger alert-dismissible fade show" role="alert">
            <strong>Something needs attention.</strong> {pageError}
            <button type="button" className="close" aria-label="Dismiss" onClick={() => setPageError('')}><span aria-hidden="true">&times;</span></button>
          </div>
        )}
        {notice && (
          <div className="alert alert-success alert-dismissible fade show" role="status">
            {notice}
            <button type="button" className="close" aria-label="Dismiss" onClick={() => setNotice('')}><span aria-hidden="true">&times;</span></button>
          </div>
        )}

        <section className="summary-grid" aria-label="Post summary">
          <div className="summary-card summary-card--main">
            <span className="summary-label">Total blog posts</span>
            <strong className="summary-number">{loading && !pageData ? '—' : totalPosts}</strong>
            <span className="summary-footnote">Across all pages</span>
          </div>
          <div className="summary-card">
            <span className="summary-label">Published on this page</span>
            <strong className="summary-number">{loading && !pageData ? '—' : publishedCountOnPage}</strong>
            <span className="summary-footnote">Visible page only</span>
          </div>
          <div className="summary-card">
            <span className="summary-label">Drafts on this page</span>
            <strong className="summary-number">{loading && !pageData ? '—' : draftCountOnPage}</strong>
            <span className="summary-footnote">Visible page only</span>
          </div>
        </section>

        <section className="posts-section">
          <div className="section-toolbar">
            <div>
              <h2 className="section-title">Your posts</h2>
              <p className="section-description">Browse and manage the content saved in your database.</p>
            </div>
            <div className="search-box">
              <span className="search-icon" aria-hidden="true">⌕</span>
              <input className="form-control" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search this page…" aria-label="Search posts on this page" />
            </div>
          </div>

          {loading ? (
            <div className="state-panel">
              <div className="spinner-border text-primary" role="status"><span className="sr-only">Loading posts…</span></div>
              <p className="mb-0 mt-3">Loading your posts…</p>
            </div>
          ) : pageError && !pageData ? (
            <div className="state-panel">
              <div className="state-icon state-icon--error">!</div>
              <h3>Unable to load posts</h3>
              <p className="text-muted">Check that Spring Boot is running at <code>localhost:8080</code>.</p>
              <button type="button" className="btn btn-outline-primary" onClick={() => loadPosts(page)}>Try again</button>
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="state-panel">
              <div className="state-icon">✎</div>
              <h3>{search ? 'No matching posts' : 'No posts yet'}</h3>
              <p className="text-muted">{search ? 'Try a different search term on this page.' : 'Create your first blog post to get started.'}</p>
              {!search && <button type="button" className="btn btn-primary" onClick={openCreateModal}>Create your first post</button>}
            </div>
          ) : (
            <div className="row">
              {filteredPosts.map((post) => (
                <div className="col-lg-4 col-md-6 mb-4" key={post.id}>
                  <PostCard post={post} onView={openDetails} onEdit={openEditModal} onDelete={deletePost} />
                </div>
              ))}
            </div>
          )}

          <div className="pagination-bar">
            <span className="pagination-caption">
              {totalPosts === 0 ? 'No posts' : `Page ${page + 1} of ${Math.max(totalPages, 1)} · ${totalPosts} post${totalPosts === 1 ? '' : 's'}`}
            </span>
            <div className="btn-group" role="group" aria-label="Post pages">
              <button className="btn btn-outline-secondary btn-sm" type="button" disabled={loading || page <= 0} onClick={() => loadPosts(page - 1)}>Previous</button>
              <button className="btn btn-outline-secondary btn-sm" type="button" disabled={loading || page + 1 >= totalPages} onClick={() => loadPosts(page + 1)}>Next</button>
            </div>
          </div>
        </section>

        <footer className="app-footer">
          <span>Blog Studio</span>
          <span>React UI · Bootstrap 4 · Spring Boot REST API</span>
        </footer>
      </main>

      <PostDetailsModal
        open={detailsOpen}
        post={detailsPost}
        loading={detailsLoading}
        error={detailsError}
        onClose={() => setDetailsOpen(false)}
        onEdit={(post) => { setDetailsOpen(false); openEditModal(post); }}
      />

      <PostFormModal
        open={modalOpen}
        post={editingPost}
        busy={saving}
        error={modalError}
        onClose={() => { setModalOpen(false); setEditingPost(null); setModalError(''); }}
        onSave={savePost}
      />
    </div>
  );
}
