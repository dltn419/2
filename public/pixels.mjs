// Render the layered drawings on a fixed grid once per costume, independent of screen DPI.
const frames = new Map();
function bake(source, width, height) {
  const key = width + ':' + source;
  if (frames.has(key)) return frames.get(key);
  const image = new Image();
  const ready = new Promise((resolve, reject) => {
    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(image, 0, 0, width, height);
      resolve(canvas.toDataURL());
    };
    image.onerror = reject;
  });
  image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(source);
  if (frames.size >= 100) frames.delete(frames.keys().next().value);
  frames.set(key, ready);
  return ready;
}

customElements.define('pixel-art', class extends HTMLElement {
  async connectedCallback() {
    const svg = this.querySelector('svg');
    if (!svg) return;
    const world = this.classList.contains('life-world');
    const mini = this.hasAttribute('mini');
    const [w,h] = world ? [432,134] : mini ? [48,50] : [92,146];
    const drawing = svg.cloneNode(true);
    drawing.setAttribute('width',w);
    drawing.setAttribute('height',h);
    drawing.setAttribute('shape-rendering','crispEdges');
    if (world) drawing.setAttribute('viewBox','-144 0 648 200');
    const frame = async () => {
      const img = new Image();
      img.alt = '';
      img.src = await bake(new XMLSerializer().serializeToString(drawing),w,h);
      await img.decode();
      return img;
    };
    try {
      const open = await frame();
      if (!this.isConnected) return;
      this.replaceChildren(open);
      if (!mini && !world && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        drawing.querySelectorAll('.life-eyes').forEach(eye => eye.innerHTML = '<path d="M-4 1h8" stroke="#392e38" stroke-width="2"/>');
        this.append(await frame());
      }
    } catch {
      // The original drawing remains visible when decoding is unavailable.
    }
  }
});
