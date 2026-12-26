/**
 * sanitizeHtml — strict allowlist cleaner for owner-authored article HTML.
 *
 * Applied in two places: once when the admin editor saves an article, and
 * again before the public article page renders stored content, so the site
 * never executes markup that escaped the editor. Only a small, article-safe
 * subset survives:
 *   tags:  p, h2, h3, strong, em, u, ul, ol, li, a, br, img, blockquote
 *   attrs: a → href/title; img → src/alt
 * Everything else — script/style/iframe/event handlers/javascript: URLs —
 * is removed or unwrapped, keeping visible text intact where possible.
 */

const ALLOWED_TAGS = new Set([
  'p', 'h2', 'h3', 'strong', 'em', 'u',
  'ul', 'ol', 'li', 'a', 'br', 'img', 'blockquote', 'div',
]);

const ALLOWED_ATTRS = {
  a: new Set(['href', 'title']),
  img: new Set(['src', 'alt']),
};

export function sanitizeHtml(dirty) {
  if (!dirty) return '';
  let parsed;
  try {
    parsed = new DOMParser().parseFromString(
      `<div id="root">${String(dirty)}</div>`,
      'text/html'
    );
  } catch {
    return '';
  }

  const root = parsed.getElementById('root') || parsed.body;
  if (!root) return '';

  root.querySelectorAll('*').forEach((el) => {
    const tag = el.tagName.toLowerCase();

    if (!ALLOWED_TAGS.has(tag)) {
      el.replaceWith(...el.childNodes);
      return;
    }

    Array.from(el.attributes).forEach((attr) => {
      const name = attr.name.toLowerCase();
      const allowed = ALLOWED_ATTRS[tag];
      if (!allowed || !allowed.has(name)) {
        el.removeAttribute(attr.name);
      }
    });

    if (tag === 'a') {
      const href = (el.getAttribute('href') || '').trim();
      if (href && !/^(https?:|mailto:|tel:|#|\/)/i.test(href)) {
        el.removeAttribute('href');
      }
      el.setAttribute('rel', 'noopener noreferrer');
      if (el.getAttribute('target') !== '_blank') el.removeAttribute('target');
      else el.setAttribute('target', '_blank');
    }

    if (tag === 'img') {
      const src = (el.getAttribute('src') || '').trim();
      if (!/^(https?:\/\/|data:image\/)/i.test(src)) {
        el.removeAttribute('src');
      }
    }
  });

  return root.innerHTML;
}

export default sanitizeHtml;
