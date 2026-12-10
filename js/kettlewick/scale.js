/** Fit fixed-width Kettlewick (and WIA pane) mocks by scaling, not reflowing. */

export const KW_APP_WIDTH = 1000;
export const WIA_PANE_WIDTH = 400;

function bindScale(wrap, canvas, designWidth) {
  if (!wrap || !canvas || wrap.dataset.kwScaleBound) return;
  wrap.dataset.kwScaleBound = "1";

  const fit = () => {
    const avail = wrap.clientWidth;
    if (!avail) return;
    const scale = Math.min(1, avail / designWidth);
    canvas.style.width = `${designWidth}px`;
    canvas.style.maxWidth = `${designWidth}px`;
    if (scale < 0.999) {
      canvas.style.transform = `scale(${scale})`;
      canvas.style.transformOrigin = "top left";
      const h = canvas.offsetHeight;
      wrap.style.height = h ? `${Math.ceil(h * scale)}px` : "";
    } else {
      canvas.style.transform = "";
      wrap.style.height = "";
    }
  };

  const ro = new ResizeObserver(fit);
  ro.observe(wrap);
  fit();
  new MutationObserver(() => {
    requestAnimationFrame(fit);
  }).observe(canvas, { childList: true, subtree: true, attributes: true });
}

export function layoutKwScale(wrap) {
  if (!wrap) return;
  const canvas = wrap.querySelector(":scope > .kw-app-canvas");
  if (canvas) bindScale(wrap, canvas, KW_APP_WIDTH);
}

export function layoutWiaPaneScale(card) {
  if (!card) return;
  const canvas = card.querySelector(":scope > .wia-kw-scale-inner");
  if (canvas) bindScale(card, canvas, WIA_PANE_WIDTH);
}

export function initAllKwScales(root = document) {
  root.querySelectorAll(".kw-stage-wrap").forEach(layoutKwScale);
  root.querySelectorAll(".wia-pane-card").forEach(layoutWiaPaneScale);
}