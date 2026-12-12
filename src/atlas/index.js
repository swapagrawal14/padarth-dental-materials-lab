// Atlas entry: index (#/atlas) and detail (#/atlas/<id>). Re-renders when the Hinglish toggle changes.
import { renderAtlasIndex } from './list.js';
import { renderAtlasDetail } from './detail.js';

export function renderAtlas(el, { id, query }) {
  const draw = () => (id ? renderAtlasDetail(el, id) : renderAtlasIndex(el, query));
  const cleanups = [];
  const run = () => { cleanups.forEach((c) => c && c()); cleanups.length = 0; cleanups.push(draw()); };
  run();
  // The index keeps its own search state, so only the detail page needs a redraw on toggle.
  const onToggle = () => { if (id) run(); };
  document.addEventListener('hinglish', onToggle);
  return () => { document.removeEventListener('hinglish', onToggle); cleanups.forEach((c) => c && c()); };
}
