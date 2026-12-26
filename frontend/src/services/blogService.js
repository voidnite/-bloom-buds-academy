/**
 * blogService — blog article persistence on Supabase.
 *
 * Admin operations (list drafts too, create, edit, delete, upload) run with
 * the administrator's JWT and succeed only for allowlisted accounts under the
 * RLS and storage policies of migration 0006. Public fetchers run with the
 * same publishable client but receive ONLY rows whose status is 'published',
 * because the database-level policy filters drafts for anon/authenticated —
 * the client performs no status filtering of its own.
 */

import { requireSupabase } from './supabaseClient';

const TABLE = 'blog_posts';
const IMAGE_BUCKET = 'blog-images';

function sanitiseTerm(raw) {
  return String(raw || '')
    .replace(/[^\p{L}\p{N}\s.'-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/* ── Admin operations ─────────────────────────────────────────────────── */

/**
 * listPosts — admin table listing with optional status filter and search.
 * Drafts and published posts are both visible to allowlisted admins only.
 * @returns {Promise<{rows: object[]}>}
 */
export async function listPosts({ status = '', search = '' } = {}) {
  const supabase = requireSupabase();

  let query = supabase
    .from(TABLE)
    .select('*')
    .order('updated_at', { ascending: false });

  if (status) query = query.eq('status', status);

  const term = sanitiseTerm(search);
  if (term) {
    const pattern = `%${term.replace(/[%_,()]/g, ' ')}%`;
    query = query.or(`title.ilike.${pattern},slug.ilike.${pattern},category.ilike.${pattern}`);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message || 'Blog posts could not be loaded.');
  return { rows: Array.isArray(data) ? data : [] };
}

/** Fetch a single post (draft or published) by id — admin sessions only. */
export async function getPost(id) {
  const supabase = requireSupabase();
  const { data, error } = await supabase.from(TABLE).select('*').eq('id', id).maybeSingle();
  if (error) throw new Error(error.message || 'The article could not be loaded.');
  if (!data) throw new Error('The article could not be found.');
  return data;
}

/** Create a post from a prepared payload (content must already be sanitised). */
export async function createPost(payload) {
  const supabase = requireSupabase();
  const { error } = await supabase.from(TABLE).insert(payload);
  if (error) throw new Error(error.message || 'The article could not be saved.');
}

/** Update an existing post (partial payload). */
export async function updatePost(id, payload) {
  const supabase = requireSupabase();
  const { error } = await supabase.from(TABLE).update(payload).eq('id', id);
  if (error) throw new Error(error.message || 'The article could not be saved.');
}

/** Delete a post — admins only, callers always confirm first in the UI. */
export async function deletePost(id) {
  const supabase = requireSupabase();
  const { error } = await supabase.from(TABLE).delete().eq('id', id);
  if (error) throw new Error(error.message || 'The article could not be deleted.');
}

/**
 * uploadFeaturedImage — store an image in the admin-only-writable
 * blog-images bucket and return its public URL plus storage path.
 * Uploads run with the admin session's JWT; storage policies reject any
 * non-allowlisted caller.
 */
export async function uploadFeaturedImage(file, keyBase) {
  const supabase = requireSupabase();

  const ext = String(file.name.split('.').pop() || 'jpg').replace(/[^a-z0-9]/gi, '').slice(0, 5) || 'jpg';
  const safeBase = String(keyBase || 'article').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '') || 'article';
  const path = `blog/${safeBase}-${Date.now()}.${ext}`;

  const { error } = await supabase.storage
    .from(IMAGE_BUCKET)
    .upload(path, file, { upsert: false, contentType: file.type || 'image/*' });
  if (error) throw new Error(error.message || 'The image could not be uploaded.');

  const { data } = supabase.storage.from(IMAGE_BUCKET).getPublicUrl(path);
  return { path, url: data?.publicUrl || '' };
}

/* ── Public website fetchers (published rows only, by RLS) ──────────────── */

/** Listing fields for the public blog grid. */
export async function fetchPublishedPosts() {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from(TABLE)
    .select('id,title,slug,excerpt,category,featured_image_url,published_at')
    .eq('status', 'published')
    .order('published_at', { ascending: false });
  if (error) throw new Error(error.message || 'Articles could not be loaded.');
  return Array.isArray(data) ? data : [];
}

/** Full published article by slug — drafts are invisible at the database level. */
export async function fetchPublishedPost(slug) {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle();
  if (error) throw new Error(error.message || 'The article could not be loaded.');
  return data || null;
}
