/**
 * Ready-made A+ content modules ("From the publisher") for the admin book
 * editor. Each module returns sanitized-HTML compatible markup using only
 * tags/classes allowed by sanitizeRichContent (aplus-* class prefix).
 */

export type AplusModuleId = 'hero' | 'split' | 'splitFlip' | 'highlights' | 'quote' | 'specs' | 'banner' | 'image';

export const aplusModuleIds: AplusModuleId[] = ['hero', 'split', 'splitFlip', 'highlights', 'quote', 'specs', 'banner', 'image'];

const imageHint = '<figure><p class="aplus-img-hint"><em>Insert an image here with the image tool, then delete this note.</em></p><figcaption>Add a caption</figcaption></figure>';

export function aplusModuleHtml(id: AplusModuleId): string {
  switch (id) {
    case 'hero':
      return `<div class="aplus-hero">${imageHint}<h2>Your headline goes here</h2><p>Introduce the book with a short paragraph that sets the mood and the promise of the story.</p></div>`;
    case 'split':
      return `<div class="aplus-split">${imageHint}<div class="aplus-split-text"><h3>Feature title</h3><p>Describe what makes this feature or chapter special in one or two sentences.</p></div></div>`;
    case 'splitFlip':
      return `<div class="aplus-split aplus-split-flip"><div class="aplus-split-text"><h3>Feature title</h3><p>Describe what makes this feature or chapter special in one or two sentences.</p></div>${imageHint}</div>`;
    case 'highlights':
      return `<div class="aplus-cols"><div class="aplus-col"><h4>Highlight one</h4><p>A short benefit or detail worth calling out.</p></div><div class="aplus-col"><h4>Highlight two</h4><p>A short benefit or detail worth calling out.</p></div><div class="aplus-col"><h4>Highlight three</h4><p>A short benefit or detail worth calling out.</p></div></div>`;
    case 'quote':
      return '<blockquote class="aplus-quote"><p>A memorable line from the book, a review, or a short editorial note.</p><cite>— Attribution or source</cite></blockquote>';
    case 'specs':
      return `<table class="aplus-table"><thead><tr><th scope="col">Detail</th><th scope="col">This edition</th></tr></thead><tbody><tr><th scope="row">Feature</th><td>Value</td></tr><tr><th scope="row">Feature</th><td>Value</td></tr><tr><th scope="row">Feature</th><td>Value</td></tr></tbody></table>`;
    case 'banner':
      return '<div class="aplus-banner"><h2>A statement about the book</h2><p>One or two sentences of supporting copy, centered.</p></div>';
    case 'image':
      return imageHint;
  }
}
