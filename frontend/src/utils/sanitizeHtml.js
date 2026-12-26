/**
 * sanitizeHtml — XSS-safe cleaning for owner-authored article HTML.
 *
 * Implementation is DOMPurify (the industry-standard sanitiser), configured
 * to the strict article subset — NOT a homemade regex-only cleaner. It runs
 * in two defence-in-depth layers:
 *   1. when the admin editor saves an article (BlogEditorPage), and
 *   2. again immediately before the public article page renders stored
 *      content (BlogArticlePage), so nothing unsafe reaches the DOM even if
 *      a row were ever written by another path.
 *
 * Allowed tags:  p, h2, h3, strong, em, u, ul, ol, li, a, br, img,
 *               blockquote, div, span.
 * Allowed attrs: a → href, title, target, rel; img → src, alt.
 * URIs are restricted to http(s), mailto, tel, in-page (#/…), root-relative
 * (/…) and data:image/* (editor-inserted inline images). DOMPurify strips
 * scripts/styles/iframes/event handlers/javascript: URLs and mutation-XSS
 * vectors by construction; a post-sanitise hook additionally forces every
 * anchor to open safely (rel="noopener noreferrer").
 */

import DOMPurify from 'dompurify';

const ALLOWED_TAGS = [
  'p', 'h2', 'h3', 'strong', 'em', 'u',
  'ul', 'ol', 'li', 'a', 'br', 'img', 'blockquote', 'div', 'span',
];

const ALLOWED_ATTR = [
  'href', 'title', 'target', 'rel', // anchors
  'src', 'alt',                     // images
];

const ALLOWED_URI_REGEXP = /^(?:(?:https?:|mailto:|tel:)|\/|#|data:image\/)/i;

let hooksInstalled = false;

function ensureHooks() {
  if (hooksInstalled) return;
  hooksInstalled = true;

  DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    if (node.tagName === 'A') {
      node.setAttribute('rel', 'noopener noreferrer');
      if (node.getAttribute('target') === '_blank') {
        node.setAttribute('target', '_blank');
      } else {
        node.removeAttribute('target');
      }
    }
  });
}

export function sanitizeHtml(dirty) {
  if (!dirty) return '';
  if (typeof window === 'undefined' || typeof DOMPurify?.sanitize !== 'function') {
    // Never render unsanitised markup as a fallback.
    return '';
  }
  ensureHooks();
  return DOMPurify.sanitize(String(dirty), {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    ALLOWED_URI_REGEXP,
    ALLOW_DATA_ATTR: false,
    ALLOW_ARIA_ATTR: false,
    FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'form', 'input', 'button', 'svg', 'math'],
    FORBID_ATTR: ['style', 'srcset', 'formaction'],
    KEEP_CONTENT: true,
    SANITIZE_DOM: true,
    WHOLE_DOCUMENT: false,
    RETURN_TRUSTED_TYPE: false,
  });
}

export default sanitizeHtml;
