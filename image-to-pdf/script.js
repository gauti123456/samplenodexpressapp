/* Image → PDF (Live Preview)
   - Loads images via file input or drag & drop
   - Lets you reorder/remove
   - Choose page size/orientation/margins/fit/background
   - Live previews render each PDF page
   - Export to PDF using jsPDF
*/

(function () {
  const { jsPDF } = window.jspdf || {};

  const elements = {
    fileInput: document.getElementById('fileInput'),
    dropzone: document.getElementById('dropzone'),
    clearBtn: document.getElementById('clearBtn'),
    downloadBtn: document.getElementById('downloadBtn'),
    fileInfo: document.getElementById('fileInfo'),
    pageSize: document.getElementById('pageSize'),
    customWidthWrap: document.getElementById('customWidthWrap'),
    customHeightWrap: document.getElementById('customHeightWrap'),
    customWidth: document.getElementById('customWidth'),
    customHeight: document.getElementById('customHeight'),
    orientation: document.getElementById('orientation'),
    margin: document.getElementById('margin'),
    fitMode: document.getElementById('fitMode'),
    background: document.getElementById('background'),
    pdfName: document.getElementById('pdfName'),
    previews: document.getElementById('previews'),
    imageList: document.getElementById('imageList'),
    summary: document.getElementById('summary'),
  };

  const PAGE_SIZES_MM = {
    A5: [148, 210],
    A4: [210, 297],
    A3: [297, 420],
    Letter: [215.9, 279.4],
    Legal: [215.9, 355.6],
    Tabloid: [279.4, 431.8],
  };

  const POINTS_PER_MM = 72 / 25.4;

  /** @type {Array<{id: string, name: string, dataUrl: string, width: number, height: number}>} */
  let imageItems = [];

  // -------- File handling --------
  elements.fileInput.addEventListener('change', (e) => {
    if (e.target.files) {
      handleFiles(e.target.files);
      e.target.value = '';
    }
  });

  ;['dragenter', 'dragover'].forEach((evt) => {
    elements.dropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
      elements.dropzone.classList.add('dragover');
    });
  });
  ;['dragleave', 'drop'].forEach((evt) => {
    elements.dropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
      elements.dropzone.classList.remove('dragover');
    });
  });
  elements.dropzone.addEventListener('drop', (e) => {
    const dt = e.dataTransfer;
    if (dt && dt.files) handleFiles(dt.files);
  });

  elements.dropzone.addEventListener('click', () => elements.fileInput.click());
  elements.dropzone.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      elements.fileInput.click();
    }
  });

  elements.clearBtn.addEventListener('click', () => {
    imageItems = [];
    renderAll();
  });

  // Settings events -> re-render previews
  [
    elements.pageSize,
    elements.customWidth,
    elements.customHeight,
    elements.orientation,
    elements.margin,
    elements.fitMode,
    elements.background,
    elements.pdfName,
  ].forEach((el) => el.addEventListener('input', renderPreviews));

  elements.pageSize.addEventListener('change', () => {
    const isCustom = elements.pageSize.value === 'Custom';
    elements.customWidthWrap.hidden = !isCustom;
    elements.customHeightWrap.hidden = !isCustom;
    renderPreviews();
  });

  elements.downloadBtn.addEventListener('click', async () => {
    try {
      elements.downloadBtn.disabled = true;
      await generatePdf();
    } catch (err) {
      console.error(err);
      alert('Failed to generate PDF. See console for details.');
    } finally {
      elements.downloadBtn.disabled = imageItems.length === 0;
    }
  });

  function updateInfo() {
    elements.fileInfo.textContent = imageItems.length === 0
      ? 'No images'
      : `${imageItems.length} image${imageItems.length > 1 ? 's' : ''}`;

    elements.clearBtn.disabled = imageItems.length === 0;
    elements.downloadBtn.disabled = imageItems.length === 0;
    elements.summary.textContent = `${imageItems.length} page${imageItems.length !== 1 ? 's' : ''}`;
  }

  async function handleFiles(fileList) {
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) return;

    for (const file of files) {
      const dataUrl = await readFileAsDataUrl(file);
      const { width, height } = await getImageSize(dataUrl);
      imageItems.push({
        id: crypto.randomUUID(),
        name: file.name || 'image',
        dataUrl,
        width,
        height,
      });
    }
    renderAll();
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function getImageSize(dataUrl) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
      img.onerror = reject;
      img.src = dataUrl;
    });
  }

  function renderAll() {
    updateInfo();
    renderImageList();
    renderPreviews();
  }

  function renderImageList() {
    elements.imageList.innerHTML = '';
    imageItems.forEach((item, index) => {
      const li = document.createElement('li');
      li.className = 'image-item';
      li.setAttribute('data-id', item.id);

      const img = document.createElement('img');
      img.className = 'image-thumb';
      img.src = item.dataUrl;
      img.alt = item.name;

      const name = document.createElement('div');
      name.className = 'image-name';
      name.textContent = item.name;

      const actions = document.createElement('div');
      actions.className = 'image-actions';

      const upBtn = document.createElement('button');
      upBtn.className = 'icon-btn';
      upBtn.title = 'Move up';
      upBtn.innerHTML = '⬆️';
      upBtn.addEventListener('click', () => moveItem(index, -1));

      const downBtn = document.createElement('button');
      downBtn.className = 'icon-btn';
      downBtn.title = 'Move down';
      downBtn.innerHTML = '⬇️';
      downBtn.addEventListener('click', () => moveItem(index, +1));

      const removeBtn = document.createElement('button');
      removeBtn.className = 'icon-btn';
      removeBtn.title = 'Remove';
      removeBtn.innerHTML = '🗑️';
      removeBtn.addEventListener('click', () => removeItem(index));

      actions.append(upBtn, downBtn, removeBtn);
      li.append(img, name, actions);
      elements.imageList.appendChild(li);
    });
  }

  function moveItem(index, delta) {
    const newIndex = index + delta;
    if (newIndex < 0 || newIndex >= imageItems.length) return;
    const [moved] = imageItems.splice(index, 1);
    imageItems.splice(newIndex, 0, moved);
    renderAll();
  }

  function removeItem(index) {
    imageItems.splice(index, 1);
    renderAll();
  }

  function getSettings() {
    let widthMm, heightMm;
    const sizeKey = elements.pageSize.value;
    if (sizeKey === 'Custom') {
      widthMm = clampNumber(parseFloat(elements.customWidth.value) || 210, 10, 2000);
      heightMm = clampNumber(parseFloat(elements.customHeight.value) || 297, 10, 2000);
    } else {
      const preset = PAGE_SIZES_MM[sizeKey] || PAGE_SIZES_MM.A4;
      widthMm = preset[0];
      heightMm = preset[1];
    }

    const orientation = elements.orientation.value; // 'portrait' | 'landscape'
    if (orientation === 'landscape') {
      const t = widthMm; widthMm = heightMm; heightMm = t;
    }

    const marginMm = clampNumber(parseFloat(elements.margin.value) || 0, 0, Math.min(widthMm, heightMm) / 2 - 1);

    const fitMode = elements.fitMode.value; // 'contain' | 'cover' | 'fit-width' | 'fit-height'
    const background = elements.background.value || '#ffffff';
    const pdfName = (elements.pdfName.value || 'images.pdf').replace(/\s+/g, '-');

    return { widthMm, heightMm, marginMm, fitMode, background, orientation, pdfName };
  }

  function clampNumber(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function renderPreviews() {
    const settings = getSettings();
    elements.previews.innerHTML = '';

    // choose preview scale so pages are ~260px wide
    const targetWidthPx = 260;
    const scale = targetWidthPx / settings.widthMm;

    imageItems.forEach((item, i) => {
      const card = document.createElement('div');
      card.className = 'preview-card';

      const wrap = document.createElement('div');
      wrap.className = 'preview-canvas-wrap';

      const canvas = document.createElement('canvas');
      const canvasWidth = Math.round(settings.widthMm * scale);
      const canvasHeight = Math.round(settings.heightMm * scale);
      canvas.width = canvasWidth * window.devicePixelRatio;
      canvas.height = canvasHeight * window.devicePixelRatio;
      canvas.style.width = canvasWidth + 'px';
      canvas.style.height = canvasHeight + 'px';
      canvas.className = 'preview-canvas';

      wrap.appendChild(canvas);

      const label = document.createElement('div');
      label.className = 'page-label';
      label.textContent = `Page ${i + 1}`;

      card.append(wrap, label);
      elements.previews.appendChild(card);

      drawPreviewPage(canvas, item, settings);
    });
  }

  function drawPreviewPage(canvas, item, settings) {
    const dpr = window.devicePixelRatio || 1;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const widthPx = canvas.width;
    const heightPx = canvas.height;

    // fill background
    ctx.save();
    ctx.fillStyle = settings.background || '#ffffff';
    ctx.fillRect(0, 0, widthPx, heightPx);
    ctx.restore();

    const contentWidthMm = Math.max(0, settings.widthMm - settings.marginMm * 2);
    const contentHeightMm = Math.max(0, settings.heightMm - settings.marginMm * 2);
    const pxPerMm = (widthPx / dpr) / settings.widthMm * dpr;

    const contentX = Math.round(settings.marginMm * pxPerMm);
    const contentY = Math.round(settings.marginMm * pxPerMm);
    const contentWidthPx = Math.round(contentWidthMm * pxPerMm);
    const contentHeightPx = Math.round(contentHeightMm * pxPerMm);

    // compute image placement
    const { drawX, drawY, drawW, drawH } = computePlacement(
      item.width, item.height,
      contentWidthPx, contentHeightPx,
      settings.fitMode
    );

    // center within content box
    const offsetX = contentX + Math.round((contentWidthPx - drawW) / 2);
    const offsetY = contentY + Math.round((contentHeightPx - drawH) / 2);

    const img = new Image();
    img.onload = () => {
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
    };
    img.src = item.dataUrl;

    // content border
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = Math.max(1, dpr);
    ctx.strokeRect(contentX, contentY, contentWidthPx, contentHeightPx);
    ctx.restore();
  }

  function computePlacement(imgW, imgH, boxW, boxH, fitMode) {
    if (imgW <= 0 || imgH <= 0 || boxW <= 0 || boxH <= 0) {
      return { drawX: 0, drawY: 0, drawW: 0, drawH: 0 };
    }
    const imgAspect = imgW / imgH;
    const boxAspect = boxW / boxH;

    if (fitMode === 'fit-width') {
      const w = boxW; const h = Math.round(w / imgAspect);
      const clampedH = Math.min(h, boxH);
      return { drawX: 0, drawY: 0, drawW: w, drawH: clampedH };
    }
    if (fitMode === 'fit-height') {
      const h = boxH; const w = Math.round(h * imgAspect);
      const clampedW = Math.min(w, boxW);
      return { drawX: 0, drawY: 0, drawW: clampedW, drawH: h };
    }

    if (fitMode === 'cover') {
      // fill entire box, potentially cropping
      if (imgAspect > boxAspect) {
        const h = boxH; const w = Math.round(h * imgAspect);
        return { drawX: 0, drawY: 0, drawW: w, drawH: h };
      } else {
        const w = boxW; const h = Math.round(w / imgAspect);
        return { drawX: 0, drawY: 0, drawW: w, drawH: h };
      }
    }

    // contain
    if (imgAspect > boxAspect) {
      const w = boxW; const h = Math.round(w / imgAspect);
      return { drawX: 0, drawY: 0, drawW: w, drawH: h };
    } else {
      const h = boxH; const w = Math.round(h * imgAspect);
      return { drawX: 0, drawY: 0, drawW: w, drawH: h };
    }
  }

  async function generatePdf() {
    if (!jsPDF) throw new Error('jsPDF not loaded');
    const settings = getSettings();

    const doc = new jsPDF({
      orientation: settings.orientation,
      unit: 'pt',
      format: [settings.widthMm * POINTS_PER_MM, settings.heightMm * POINTS_PER_MM],
      compress: true,
      putOnlyUsedFonts: true,
    });

    for (let i = 0; i < imageItems.length; i++) {
      const item = imageItems[i];
      if (i > 0) doc.addPage();

      const pageW = doc.internal.pageSize.getWidth();
      const pageH = doc.internal.pageSize.getHeight();

      // background
      doc.setFillColor(settings.background);
      doc.rect(0, 0, pageW, pageH, 'F');

      const contentW = Math.max(0, pageW - mmToPt(settings.marginMm) * 2);
      const contentH = Math.max(0, pageH - mmToPt(settings.marginMm) * 2);

      // compute placement in points
      const placement = computePlacement(item.width, item.height, contentW, contentH, settings.fitMode);
      const offsetX = mmToPt(settings.marginMm) + (contentW - placement.drawW) / 2;
      const offsetY = mmToPt(settings.marginMm) + (contentH - placement.drawH) / 2;

      // jsPDF addImage supports PNG/JPEG dataURLs
      const format = item.dataUrl.startsWith('data:image/png') ? 'PNG' : 'JPEG';
      try {
        doc.addImage(item.dataUrl, format, offsetX, offsetY, placement.drawW, placement.drawH, undefined, 'FAST');
      } catch (e) {
        console.warn('Falling back to PNG for image', item.name, e);
        doc.addImage(item.dataUrl, 'PNG', offsetX, offsetY, placement.drawW, placement.drawH, undefined, 'FAST');
      }
    }

    const name = settings.pdfName.endsWith('.pdf') ? settings.pdfName : `${settings.pdfName}.pdf`;
    doc.save(name);
  }

  function mmToPt(mm) { return mm * POINTS_PER_MM; }

  // First render: none
  renderAll();
})();