import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Bold, Italic, Heading2, Heading3, Pilcrow, List, ListOrdered,
  Link2, ImagePlus, Save, ArrowLeft,
} from 'lucide-react';
import { getPost, createPost, updatePost, uploadFeaturedImage } from '@/services/blogService';
import { sanitizeHtml } from '@/utils/sanitizeHtml';
import styles from './admin.module.css';

/**
 * BlogEditorPage — the owner's article editor.
 *
 * Everything is plain-language: a title, an optional short description, the
 * five approved categories, Draft/Published status, a featured image picker,
 * and a formatting toolbar (headings, bold/italic, lists, links, images) over
 * a writing area — no HTML knowledge required. The URL slug is generated from
 * the title automatically and stays editable. Content is sanitised with a
 * strict allowlist both on save and again before public rendering.
 *
 * Saving uses the admin-only RLS-gated table policies from migration 0006;
 * drafts remain invisible to the public until published.
 */

const CATEGORIES = [
  { value: 'reading-literacy', label: 'Reading and Literacy' },
  { value: 'learning-at-home', label: 'Supporting Learning at Home' },
  { value: 'mathematics',      label: 'Mathematics' },
  { value: 'development',      label: 'Learning and Child Development' },
  { value: 'academy-news',     label: 'Academy News' },
];

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function RichTextEditor({ value, onChange, onInsertImage }) {
  const areaRef = useRef(null);

  useEffect(() => {
    const el = areaRef.current;
    if (el && document.activeElement !== el && el.innerHTML !== value) {
      el.innerHTML = value || '';
    }
  }, [value]);

  const exec = (command, arg) => {
    const el = areaRef.current;
    if (!el) return;
    el.focus();
    document.execCommand(command, false, arg);
    onChange(el.innerHTML);
  };

  const insertLink = () => {
    const url = window.prompt('Type the web address the link should open (for example https://example.com):');
    if (url && url.trim()) exec('createLink', url.trim());
  };

  const insertImage = async () => {
    const url = await onInsertImage();
    if (url) {
      exec('insertHTML', `<img src="${url}" alt="Article image" />`);
    }
  };

  const btn = (label, Icon, onClick, title) => (
    <button key={title} type="button" className={styles.editorBtn} onClick={onClick} title={title} aria-label={title}>
      <Icon size={16} aria-hidden="true" />
      <span className={styles.editorBtnLabel}>{label}</span>
    </button>
  );

  return (
    <div className={styles.editorWrap}>
      <div className={styles.editorToolbar} role="toolbar" aria-label="Formatting">
        {btn('Title', Heading2, () => exec('formatBlock', '<h2>'), 'Large heading')}
        {btn('Subheading', Heading3, () => exec('formatBlock', '<h3>'), 'Medium heading')}
        {btn('Paragraph', Pilcrow, () => exec('formatBlock', '<p>'), 'Normal paragraph text')}
        {btn('Bold', Bold, () => exec('bold'), 'Bold text')}
        {btn('Italic', Italic, () => exec('italic'), 'Italic text')}
        {btn('Bullets', List, () => exec('insertUnorderedList'), 'Bulleted list')}
        {btn('Numbers', ListOrdered, () => exec('insertOrderedList'), 'Numbered list')}
        {btn('Link', Link2, insertLink, 'Insert a link')}
        {btn('Image', ImagePlus, insertImage, 'Insert an image')}
      </div>
      <div
        ref={areaRef}
        className={styles.editorArea}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label="Article content"
        onInput={(e) => onChange(e.currentTarget.innerHTML)}
      />
      <p className={styles.editorHint}>
        Write naturally, then select text and use the buttons above to add headings,
        emphasis, lists, links or images — exactly like a normal document.
      </p>
    </div>
  );
}

function BlogEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editing = Boolean(id);

  const [loading, setLoading] = useState(editing);
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('draft');
  const [imageUrl, setImageUrl] = useState('');
  const [imagePath, setImagePath] = useState('');
  const [imageBusy, setImageBusy] = useState(false);

  useEffect(() => {
    if (!editing) return;
    let mounted = true;
    getPost(id)
      .then((post) => {
        if (!mounted) return;
        setTitle(post.title || '');
        setSlug(post.slug || '');
        setSlugTouched(true);
        setExcerpt(post.excerpt || '');
        setContent(post.content || '');
        setCategory(post.category || '');
        setStatus(post.status || 'draft');
        setImageUrl(post.featured_image_url || '');
        setImagePath(post.featured_image_path || '');
      })
      .catch((err) => setSaveError(err?.message || 'The article could not be loaded.'))
      .finally(() => mounted && setLoading(false));
    return () => { mounted = false; };
  }, [editing, id]);

  useEffect(() => {
    if (!slugTouched) setSlug(slugify(title));
  }, [title, slugTouched]);

  const insertImageFromUpload = async () => {
    // Called from inside the content toolbar: uploads then returns a public URL.
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    return new Promise((resolve) => {
      input.onchange = async () => {
        const file = input.files && input.files[0];
        if (!file) { resolve(null); return; }
        try {
          const uploaded = await uploadFeaturedImage(file, slug || 'article');
          setImagePath(uploaded.path);
          setImageUrl(uploaded.url);
          resolve(uploaded.url);
        } catch (err) {
          setSaveError(err?.message || 'The image could not be uploaded.');
          resolve(null);
        }
      };
      input.click();
    });
  };

  const chooseFeaturedImage = async (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    setImageBusy(true);
    setSaveError('');
    try {
      const uploaded = await uploadFeaturedImage(file, slug || 'article');
      setImagePath(uploaded.path);
      setImageUrl(uploaded.url);
    } catch (err) {
      setSaveError(err?.message || 'The image could not be uploaded.');
    } finally {
      setImageBusy(false);
      event.target.value = '';
    }
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (saving) return;

    const nextErrors = {};
    if (!title.trim()) nextErrors.title = 'Please give the article a title.';
    if (!slugify(slug)) nextErrors.slug = 'A web address is generated from the title — it cannot be empty.';
    if (!category) nextErrors.category = 'Please choose a category.';
    if (!String(content || '').replace(/<[^>]*>/g, '').trim()) {
      nextErrors.content = 'Please write the article content before saving.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setSaveError(Object.values(nextErrors)[0]);
      return;
    }

    setSaving(true);
    setSaveError('');
    try {
      const payload = {
        title: title.trim(),
        slug: slugify(slug),
        excerpt: excerpt.trim(),
        content: sanitizeHtml(content),
        category,
        status,
        featured_image_url: imageUrl,
        featured_image_path: imagePath,
      };
      if (editing) {
        await updatePost(id, payload);
      } else {
        await createPost(payload);
      }
      navigate('/admin/blog');
    } catch (err) {
      setSaveError(err?.message || 'The article could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <section className={styles.section}>
        <div className={styles.centeredNote}>Loading article…</div>
      </section>
    );
  }

  return (
    <section className={styles.section} aria-label="Article editor">
      <div className={styles.sectionHeadRow}>
        <div>
          <h1 className={styles.sectionTitle}>{editing ? 'Edit Blog Post' : 'Add Blog Post'}</h1>
          <p className={styles.sectionIntro}>
            Drafts stay private. Publishing makes the article appear on the public blog immediately.
          </p>
        </div>
        <Link className={styles.secondaryButton} to="/admin/blog">
          <ArrowLeft size={16} aria-hidden="true" /> Back to all posts
        </Link>
      </div>

      <form className={styles.adminForm} onSubmit={handleSave} noValidate>
        {saveError && <p className={styles.formError} role="alert">{saveError}</p>}

        <label className={styles.label} htmlFor="blog-title">
          Article title *
          <input
            id="blog-title"
            className={styles.input}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>

        <label className={styles.label} htmlFor="blog-slug">
          Web address (generated from the title — edit only if needed)
          <div className={styles.slugWrap}>
            <span className={styles.slugPrefix}>/blog/</span>
            <input
              id="blog-slug"
              className={styles.input}
              value={slug}
              onChange={(e) => { setSlugTouched(true); setSlug(e.target.value); }}
            />
          </div>
        </label>

        <label className={styles.label} htmlFor="blog-excerpt">
          Short description (shown on the blog listing)
          <textarea
            id="blog-excerpt"
            rows="2"
            className={`${styles.input} ${styles.textarea}`}
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
          />
        </label>

        <div className={styles.editGrid}>
          <label className={styles.label} htmlFor="blog-category">
            Category *
            <select
              id="blog-category"
              className={styles.select}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">Choose a category…</option>
              {CATEGORIES.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>

          <label className={styles.label} htmlFor="blog-status">
            Publication status
            <select
              id="blog-status"
              className={styles.select}
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="draft">Draft — keep private for now</option>
              <option value="published">Published — visible on the website</option>
            </select>
          </label>
        </div>

        <div className={styles.imageControl}>
          <span className={styles.label}>Featured image (shown at the top of the article)</span>
          <div className={styles.imageRow}>
            {imageUrl
              ? <img className={styles.imagePreview} src={imageUrl} alt="Featured preview" />
              : <div className={styles.imagePreviewFallback}>No image selected</div>}
            <div className={styles.imageButtons}>
              <label className={styles.secondaryButton}>
                <ImagePlus size={16} aria-hidden="true" />
                {imageBusy ? 'Uploading…' : (imageUrl ? 'Replace image' : 'Choose image')}
                <input
                  type="file"
                  accept="image/*"
                  className={styles.hiddenInput}
                  onChange={chooseFeaturedImage}
                  disabled={imageBusy}
                />
              </label>
            </div>
          </div>
        </div>

        <span className={styles.label}>Article content *</span>
        <RichTextEditor value={content} onChange={setContent} onInsertImage={insertImageFromUpload} />

        <div className={styles.saveRow}>
          <button type="submit" className={styles.primaryButton} disabled={saving || imageBusy}>
            <Save size={16} aria-hidden="true" />
            {saving ? 'Saving…' : (status === 'published' ? 'Save published article' : 'Save draft')}
          </button>
          <Link className={styles.secondaryButton} to="/admin/blog">Cancel</Link>
        </div>
      </form>
    </section>
  );
}

export default BlogEditorPage;
