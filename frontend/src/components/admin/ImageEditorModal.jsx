import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import './ImageEditorModal.css';

const ASPECT_OPTIONS = [
  { key: 'free', label: 'Free', ratio: null },
  { key: '16:9', label: '16:9', ratio: 16 / 9 },
  { key: '4:3', label: '4:3', ratio: 4 / 3 },
  { key: '1:1', label: '1:1', ratio: 1 },
  { key: '3:4', label: '3:4', ratio: 3 / 4 },
];

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 4;
const ZOOM_STEP = 0.2;
const STAGE_PAD = 20;
const MIN_CROP_SIZE = 48;
const MAX_EXPORT_DIM = 1600;
const JPEG_QUALITY = 0.88;

const clamp = (val, min, max) => Math.min(max, Math.max(min, val));

/**
 * Compute default centered crop rectangle in stage CSS pixels.
 */
function computeDefaultCropBox(aspectKey, vw, vh, fitW, fitH) {
  if (!vw || !vh) {
    return { x: 24, y: 24, width: 240, height: 180 };
  }

  const maxStageW = Math.max(MIN_CROP_SIZE, vw - STAGE_PAD * 2);
  const maxStageH = Math.max(MIN_CROP_SIZE, vh - STAGE_PAD * 2);
  const safeFitW = clamp(fitW || maxStageW * 0.85, MIN_CROP_SIZE, maxStageW);
  const safeFitH = clamp(fitH || maxStageH * 0.85, MIN_CROP_SIZE, maxStageH);

  const option = ASPECT_OPTIONS.find((o) => o.key === aspectKey);
  const ratio = option?.ratio || null;

  if (!ratio) {
    return {
      x: (vw - safeFitW) / 2,
      y: (vh - safeFitH) / 2,
      width: safeFitW,
      height: safeFitH,
    };
  }

  // Fit aspect-locked box inside the fitted image bounds first
  let width = safeFitW;
  let height = width / ratio;
  if (height > safeFitH) {
    height = safeFitH;
    width = height * ratio;
  }

  // Fallback to stage bounds if image is an extreme strip
  if (width < MIN_CROP_SIZE || height < MIN_CROP_SIZE) {
    width = maxStageW * 0.88;
    height = width / ratio;
    if (height > maxStageH * 0.88) {
      height = maxStageH * 0.88;
      width = height * ratio;
    }
  }

  return {
    x: (vw - width) / 2,
    y: (vh - height) / 2,
    width,
    height,
  };
}

/**
 * Compress full untouched image to max 1600px JPEG (0.88) for "Use Original / Skip".
 */
function exportOriginalCompressed(img) {
  const natW = img.naturalWidth || img.width;
  const natH = img.naturalHeight || img.height;
  const scale = Math.min(1, MAX_EXPORT_DIM / Math.max(natW, natH));
  const outW = Math.max(1, Math.round(natW * scale));
  const outH = Math.max(1, Math.round(natH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, outW, outH);
  ctx.drawImage(img, 0, 0, outW, outH);
  return canvas.toDataURL('image/jpeg', JPEG_QUALITY);
}

const ImageEditorModal = ({
  isOpen,
  imageSrc,
  title,
  subtitle,
  queueLabel,
  isUploadFlow = false,
  applyLabel,
  onApply,
  onUseOriginal,
  onCancel,
}) => {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const fallbackFileInputRef = useRef(null);
  const imgRef = useRef(null);
  const dragRef = useRef(null);
  const cropInitializedRef = useRef(false);

  const [activeSrc, setActiveSrc] = useState(imageSrc || '');
  const [loadingImage, setLoadingImage] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [corsBlocked, setCorsBlocked] = useState(false);
  const [naturalSize, setNaturalSize] = useState({ width: 0, height: 0 });
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });

  // Transform & adjustment states
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  // 2D orthogonal orientation matrix [a, b, c, d]: x' = a*x + b*y, y' = c*x + d*y
  const [matrix, setMatrix] = useState([1, 0, 0, 1]);
  const [aspect, setAspect] = useState('free');
  const [cropBox, setCropBox] = useState({ x: 24, y: 24, width: 280, height: 200 });
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [isPanning, setIsPanning] = useState(false);

  // Sync activeSrc whenever modal opens with a new imageSrc
  useEffect(() => {
    if (isOpen) {
      setActiveSrc(imageSrc || '');
    }
  }, [isOpen, imageSrc]);

  // Oriented natural dimensions after 90-degree rotations
  const orientedNat = useMemo(() => {
    const [a] = matrix;
    const swapped = a === 0;
    return {
      width: swapped ? naturalSize.height : naturalSize.width,
      height: swapped ? naturalSize.width : naturalSize.height,
    };
  }, [matrix, naturalSize]);

  // Base fit scale at zoom = 1
  const baseScale = useMemo(() => {
    if (!orientedNat.width || !orientedNat.height || !stageSize.width || !stageSize.height) {
      return 1;
    }
    const availW = Math.max(80, stageSize.width - STAGE_PAD * 2);
    const availH = Math.max(80, stageSize.height - STAGE_PAD * 2);
    return Math.min(availW / orientedNat.width, availH / orientedNat.height);
  }, [orientedNat, stageSize]);

  // Live output pixel dimensions badge
  const outputDimensions = useMemo(() => {
    const pixelScale = baseScale * zoom;
    if (!pixelScale || !cropBox.width || !cropBox.height) {
      return { width: 0, height: 0 };
    }
    const rawW = cropBox.width / pixelScale;
    const rawH = cropBox.height / pixelScale;
    const exportRatio = Math.min(1, MAX_EXPORT_DIM / Math.max(rawW, rawH));
    return {
      width: Math.max(1, Math.round(rawW * exportRatio)),
      height: Math.max(1, Math.round(rawH * exportRatio)),
    };
  }, [baseScale, zoom, cropBox]);

  // Measure stage container responsively
  useEffect(() => {
    if (!isOpen) return undefined;
    const el = stageRef.current;
    if (!el) return undefined;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageSize({ width: rect.width, height: rect.height });
      }
    };

    updateSize();

    let observer;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(updateSize);
      observer.observe(el);
    } else {
      window.addEventListener('resize', updateSize);
    }

    return () => {
      if (observer) observer.disconnect();
      else window.removeEventListener('resize', updateSize);
    };
  }, [isOpen]);

  // Load image with crossOrigin='anonymous' for external URLs and detect CORS restrictions
  useEffect(() => {
    if (!isOpen || !activeSrc) return undefined;

    let cancelled = false;
    cropInitializedRef.current = false;
    setLoadingImage(true);
    setLoadError('');
    setCorsBlocked(false);
    setNaturalSize({ width: 0, height: 0 });
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setMatrix([1, 0, 0, 1]);
    setAspect('free');
    setBrightness(100);
    setContrast(100);

    const isDataOrBlob = activeSrc.startsWith('data:') || activeSrc.startsWith('blob:');
    const img = new Image();
    if (!isDataOrBlob) {
      img.crossOrigin = 'anonymous';
    }

    img.onload = () => {
      if (cancelled) return;
      imgRef.current = img;
      setNaturalSize({
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
      });
      setLoadingImage(false);
    };

    img.onerror = () => {
      if (cancelled) return;
      if (!isDataOrBlob) {
        // Probe without crossOrigin to distinguish CORS restriction from broken URL
        const probe = new Image();
        probe.onload = () => {
          if (cancelled) return;
          imgRef.current = null;
          setCorsBlocked(true);
          setLoadingImage(false);
        };
        probe.onerror = () => {
          if (cancelled) return;
          imgRef.current = null;
          setLoadError('Unable to load this image URL. Please upload the image file from your device instead.');
          setLoadingImage(false);
        };
        probe.src = activeSrc;
      } else {
        imgRef.current = null;
        setLoadError('Invalid or unsupported image file. Please try another image.');
        setLoadingImage(false);
      }
    };

    img.src = activeSrc;

    return () => {
      cancelled = true;
    };
  }, [isOpen, activeSrc]);

  // Initialize default crop box once image and stage dimensions are ready
  useEffect(() => {
    if (
      !isOpen ||
      cropInitializedRef.current ||
      !orientedNat.width ||
      !orientedNat.height ||
      !stageSize.width ||
      !stageSize.height
    ) {
      return;
    }

    const fitW = orientedNat.width * baseScale;
    const fitH = orientedNat.height * baseScale;
    setCropBox(computeDefaultCropBox('free', stageSize.width, stageSize.height, fitW, fitH));
    cropInitializedRef.current = true;
  }, [isOpen, orientedNat, stageSize, baseScale]);

  // Keep latest zoom/pan/cropBox/stageSize in a ref for smooth non-passive wheel zooming
  const latestRef = useRef({ zoom, pan, cropBox, stageSize });
  useEffect(() => {
    latestRef.current = { zoom, pan, cropBox, stageSize };
  }, [zoom, pan, cropBox, stageSize]);

  // Smooth zoom around the crop box center
  const applyZoom = useCallback((nextZoomRaw) => {
    const { zoom: prevZoom, pan: prevPan, cropBox: box, stageSize: stg } = latestRef.current;
    const nextZoom = clamp(Number(nextZoomRaw.toFixed(3)), MIN_ZOOM, MAX_ZOOM);
    if (!stg.width || !stg.height || nextZoom === prevZoom) {
      setZoom(nextZoom);
      return;
    }

    const cropCx = box.x + box.width / 2;
    const cropCy = box.y + box.height / 2;
    const oldImgCx = stg.width / 2 + prevPan.x;
    const oldImgCy = stg.height / 2 + prevPan.y;
    const ratio = nextZoom / prevZoom;

    const newImgCx = cropCx - (cropCx - oldImgCx) * ratio;
    const newImgCy = cropCy - (cropCy - oldImgCy) * ratio;

    setZoom(nextZoom);
    setPan({
      x: newImgCx - stg.width / 2,
      y: newImgCy - stg.height / 2,
    });
  }, []);

  // Attach non-passive mouse-wheel zoom on stage
  useEffect(() => {
    if (!isOpen) return undefined;
    const el = stageRef.current;
    if (!el) return undefined;

    const handleWheel = (e) => {
      if (!imgRef.current) return;
      e.preventDefault();
      const delta = -e.deltaY * 0.0018;
      applyZoom(latestRef.current.zoom + delta);
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [isOpen, applyZoom]);

  // Escape key to cancel
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCancel?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  // Render live canvas preview + dark exterior mask
  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !stageSize.width || !stageSize.height) return;

    const dpr = window.devicePixelRatio || 1;
    const vw = stageSize.width;
    const vh = stageSize.height;

    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, vw, vh);

    if (!img || !naturalSize.width || !naturalSize.height) return;

    const S = baseScale * zoom;
    const imgCx = vw / 2 + pan.x;
    const imgCy = vh / 2 + pan.y;
    const [a, b, c, d] = matrix;

    ctx.save();
    if (brightness !== 100 || contrast !== 100) {
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`;
    }
    ctx.translate(imgCx, imgCy);
    ctx.transform(a * S, c * S, b * S, d * S, 0, 0);
    ctx.drawImage(img, -naturalSize.width / 2, -naturalSize.height / 2, naturalSize.width, naturalSize.height);
    ctx.restore();

    // Dimmed overlay outside the crop viewport
    ctx.fillStyle = 'rgba(15, 23, 42, 0.64)';
    const bx = clamp(cropBox.x, 0, vw);
    const by = clamp(cropBox.y, 0, vh);
    const bw = clamp(cropBox.width, 0, vw - bx);
    const bh = clamp(cropBox.height, 0, vh - by);

    ctx.fillRect(0, 0, vw, by);
    ctx.fillRect(0, by + bh, vw, Math.max(0, vh - (by + bh)));
    ctx.fillRect(0, by, bx, bh);
    ctx.fillRect(bx + bw, by, Math.max(0, vw - (bx + bw)), bh);
  }, [isOpen, stageSize, naturalSize, baseScale, zoom, pan, matrix, cropBox, brightness, contrast]);

  // Aspect ratio change handler
  const handleSelectAspect = (nextAspect) => {
    setAspect(nextAspect);
    if (!stageSize.width || !stageSize.height) return;
    const dispW = orientedNat.width * baseScale * zoom;
    const dispH = orientedNat.height * baseScale * zoom;
    setCropBox(
      computeDefaultCropBox(
        nextAspect,
        stageSize.width,
        stageSize.height,
        Math.min(dispW, stageSize.width - STAGE_PAD * 2),
        Math.min(dispH, stageSize.height - STAGE_PAD * 2)
      )
    );
  };

  // Screen-space rotations & flips using orthogonal 2x2 matrix
  const updateOrientation = (nextMatrix) => {
    setMatrix(nextMatrix);
    setPan({ x: 0, y: 0 });
    if (stageSize.width && stageSize.height && naturalSize.width && naturalSize.height) {
      const nextRotW = nextMatrix[0] === 0 ? naturalSize.height : naturalSize.width;
      const nextRotH = nextMatrix[0] === 0 ? naturalSize.width : naturalSize.height;
      const availW = Math.max(80, stageSize.width - STAGE_PAD * 2);
      const availH = Math.max(80, stageSize.height - STAGE_PAD * 2);
      const nextBase = Math.min(availW / nextRotW, availH / nextRotH);
      setCropBox(
        computeDefaultCropBox(
          aspect,
          stageSize.width,
          stageSize.height,
          nextRotW * nextBase * zoom,
          nextRotH * nextBase * zoom
        )
      );
    }
  };

  const handleRotateLeft = () => {
    const [a, b, c, d] = matrix;
    updateOrientation([c, d, -a, -b]);
  };

  const handleRotateRight = () => {
    const [a, b, c, d] = matrix;
    updateOrientation([-c, -d, a, b]);
  };

  const handleFlipHorizontal = () => {
    const [a, b, c, d] = matrix;
    setMatrix([-a, -b, c, d]);
  };

  const handleFlipVertical = () => {
    const [a, b, c, d] = matrix;
    setMatrix([a, b, -c, -d]);
  };

  const handleReset = () => {
    const identity = [1, 0, 0, 1];
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setMatrix(identity);
    setAspect('free');
    setBrightness(100);
    setContrast(100);

    if (stageSize.width && stageSize.height && naturalSize.width && naturalSize.height) {
      const availW = Math.max(80, stageSize.width - STAGE_PAD * 2);
      const availH = Math.max(80, stageSize.height - STAGE_PAD * 2);
      const resetBase = Math.min(availW / naturalSize.width, availH / naturalSize.height);
      setCropBox(
        computeDefaultCropBox(
          'free',
          stageSize.width,
          stageSize.height,
          naturalSize.width * resetBase,
          naturalSize.height * resetBase
        )
      );
    }
  };

  // Pointer interaction: Pan image on stage
  const handleStagePointerDown = (e) => {
    if (!imgRef.current || loadingImage) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragRef.current = {
      mode: 'pan',
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startPan: { ...pan },
    };
    setIsPanning(true);
  };

  // Pointer interaction: Resize crop box handles
  const handleResizePointerDown = (handle, e) => {
    if (!imgRef.current || loadingImage) return;
    e.preventDefault();
    e.stopPropagation();
    const stageEl = stageRef.current;
    if (!stageEl) return;

    stageEl.setPointerCapture?.(e.pointerId);
    dragRef.current = {
      mode: 'resize',
      handle,
      pointerId: e.pointerId,
      stageRect: stageEl.getBoundingClientRect(),
      startBox: { ...cropBox },
    };
  };

  const handleStagePointerMove = (e) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;

    if (drag.mode === 'pan') {
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;

      // Soft clamp so image always remains reachable inside stage
      const dispW = orientedNat.width * baseScale * zoom;
      const dispH = orientedNat.height * baseScale * zoom;
      const maxOffsetX = Math.max(stageSize.width * 0.45, dispW / 2 + cropBox.width / 2 - 28);
      const maxOffsetY = Math.max(stageSize.height * 0.45, dispH / 2 + cropBox.height / 2 - 28);

      setPan({
        x: clamp(drag.startPan.x + dx, -maxOffsetX, maxOffsetX),
        y: clamp(drag.startPan.y + dy, -maxOffsetY, maxOffsetY),
      });
      return;
    }

    if (drag.mode === 'resize') {
      const { handle, stageRect, startBox } = drag;
      const vw = stageRect.width;
      const vh = stageRect.height;
      const pad = 10;
      const px = clamp(e.clientX - stageRect.left, pad, vw - pad);
      const py = clamp(e.clientY - stageRect.top, pad, vh - pad);

      const option = ASPECT_OPTIONS.find((o) => o.key === aspect);
      const lockedRatio = option?.ratio || null;

      if (!lockedRatio) {
        // Free crop box resizing on any of the 8 handles
        let left = startBox.x;
        let top = startBox.y;
        let right = startBox.x + startBox.width;
        let bottom = startBox.y + startBox.height;

        if (handle.includes('w')) {
          left = clamp(px, pad, right - MIN_CROP_SIZE);
        }
        if (handle.includes('e')) {
          right = clamp(px, left + MIN_CROP_SIZE, vw - pad);
        }
        if (handle.includes('n')) {
          top = clamp(py, pad, bottom - MIN_CROP_SIZE);
        }
        if (handle.includes('s')) {
          bottom = clamp(py, top + MIN_CROP_SIZE, vh - pad);
        }

        setCropBox({
          x: left,
          y: top,
          width: right - left,
          height: bottom - top,
        });
      } else {
        // Aspect-ratio locked corner resizing
        const expandRight = handle.includes('e');
        const expandDown = handle.includes('s');
        const anchorX = expandRight ? startBox.x : startBox.x + startBox.width;
        const anchorY = expandDown ? startBox.y : startBox.y + startBox.height;

        const rawW = expandRight ? px - anchorX : anchorX - px;
        const rawH = expandDown ? py - anchorY : anchorY - py;

        const maxWStage = expandRight ? vw - pad - anchorX : anchorX - pad;
        const maxHStage = expandDown ? vh - pad - anchorY : anchorY - pad;
        const maxAllowedW = Math.max(MIN_CROP_SIZE, Math.min(maxWStage, maxHStage * lockedRatio));
        const minAllowedW = Math.min(maxAllowedW, Math.max(MIN_CROP_SIZE, MIN_CROP_SIZE * lockedRatio));

        const projectedW = (Math.max(0, rawW) + Math.max(0, rawH) * lockedRatio) / 2;
        const width = clamp(projectedW, minAllowedW, maxAllowedW);
        const height = width / lockedRatio;

        setCropBox({
          x: expandRight ? anchorX : anchorX - width,
          y: expandDown ? anchorY : anchorY - height,
          width,
          height,
        });
      }
    }
  };

  const handleStagePointerUp = (e) => {
    if (dragRef.current && dragRef.current.pointerId === e.pointerId) {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
      dragRef.current = null;
      setIsPanning(false);
    }
  };

  // Fallback local file picker when external image host blocks CORS canvas editing
  const handleReplacementFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setActiveSrc(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Export final cropped, zoomed, rotated, flipped & color-adjusted JPEG (max 1600px, quality 0.88)
  const handleApply = () => {
    const img = imgRef.current;
    if (!img || !stageSize.width || !stageSize.height) return;

    try {
      const S = baseScale * zoom;
      const naturalCropW = cropBox.width / S;
      const naturalCropH = cropBox.height / S;
      const exportRatio = Math.min(1, MAX_EXPORT_DIM / Math.max(naturalCropW, naturalCropH));

      const outW = Math.max(1, Math.round(naturalCropW * exportRatio));
      const outH = Math.max(1, Math.round(naturalCropH * exportRatio));
      const stageToOut = outW / cropBox.width;

      const exportCanvas = document.createElement('canvas');
      exportCanvas.width = outW;
      exportCanvas.height = outH;
      const ctx = exportCanvas.getContext('2d');

      // Solid white background for clean JPEG encoding
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, outW, outH);

      const imgCx = stageSize.width / 2 + pan.x;
      const imgCy = stageSize.height / 2 + pan.y;
      const outCx = (imgCx - cropBox.x) * stageToOut;
      const outCy = (imgCy - cropBox.y) * stageToOut;
      const outS = S * stageToOut;
      const [a, b, c, d] = matrix;

      ctx.save();
      if (brightness !== 100 || contrast !== 100) {
        ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`;
      }
      ctx.translate(outCx, outCy);
      ctx.transform(a * outS, c * outS, b * outS, d * outS, 0, 0);
      ctx.drawImage(
        img,
        -naturalSize.width / 2,
        -naturalSize.height / 2,
        naturalSize.width,
        naturalSize.height
      );
      ctx.restore();

      const jpegDataUrl = exportCanvas.toDataURL('image/jpeg', JPEG_QUALITY);
      onApply?.(jpegDataUrl);
    } catch (error) {
      console.error('Canvas export error:', error);
      setCorsBlocked(true);
    }
  };

  // Skip editing and use full untouched original image (cleanly compressed if local)
  const handleSkipUseOriginal = () => {
    const img = imgRef.current;
    if (img && !corsBlocked) {
      try {
        const compressedOriginal = exportOriginalCompressed(img);
        onUseOriginal?.(compressedOriginal);
        return;
      } catch {
        // Fallback to raw source if external URL tainted canvas
      }
    }
    onUseOriginal?.(activeSrc);
  };

  if (!isOpen) return null;

  const canEdit = Boolean(imgRef.current) && !loadingImage && !corsBlocked && !loadError;
  const resolvedTitle = title || (isUploadFlow ? 'Edit Your Uploaded Image' : 'Edit & Crop Gallery Image');

  return (
    <div className="iem-overlay" role="dialog" aria-modal="true" aria-label={resolvedTitle}>
      <div className="iem-modal">
        <div className="iem-header">
          <div className="iem-header-titles">
            <h3>
              <span>✂️ {resolvedTitle}</span>
              {queueLabel && <span className="iem-queue-badge">{queueLabel}</span>}
            </h3>
            {subtitle && <p className="iem-subtitle">{subtitle}</p>}
          </div>
          <button
            type="button"
            className="iem-close-btn"
            onClick={onCancel}
            aria-label="Close image editor"
          >
            ✕
          </button>
        </div>

        {isUploadFlow && !corsBlocked && !loadError && (
          <div className="iem-upload-banner">
            <span>
              <strong>Would you like to edit this uploaded photo?</strong> Crop, zoom, rotate, or adjust lighting now — or click <em>Use Original / Skip</em>.
            </span>
          </div>
        )}

        {corsBlocked && (
          <div className="iem-cors-banner">
            <span>
              ⚠️ This external image server blocks browser canvas editing (CORS security restriction). Re-upload the image file from your device to crop, zoom, and edit it.
            </span>
            <input
              ref={fallbackFileInputRef}
              id="iem-reupload-file"
              name="iemReuploadFile"
              type="file"
              accept="image/*"
              aria-label="Re-upload image file"
              onChange={handleReplacementFile}
              style={{ display: 'none' }}
            />
            <button
              type="button"
              className="iem-cors-upload-btn"
              onClick={() => fallbackFileInputRef.current?.click()}
            >
              📁 Re-upload Image File
            </button>
          </div>
        )}

        <div className="iem-body">
          {/* Interactive HTML5 Canvas Stage */}
          <div
            ref={stageRef}
            className={`iem-stage ${isPanning ? 'is-panning' : ''}`}
            onPointerDown={handleStagePointerDown}
            onPointerMove={handleStagePointerMove}
            onPointerUp={handleStagePointerUp}
            onPointerCancel={handleStagePointerUp}
          >
            <canvas ref={canvasRef} className="iem-canvas" />

            {loadingImage && (
              <div className="iem-stage-status">
                <span>Loading image into editor...</span>
              </div>
            )}

            {!loadingImage && (corsBlocked || loadError) && (
              <div className="iem-stage-status">
                <span>
                  {loadError ||
                    'Preview editing unavailable due to external host CORS headers. Click "Re-upload Image File" above to edit a local copy.'}
                </span>
              </div>
            )}

            {canEdit && (
              <>
                <div
                  className="iem-crop-box"
                  style={{
                    left: `${cropBox.x}px`,
                    top: `${cropBox.y}px`,
                    width: `${cropBox.width}px`,
                    height: `${cropBox.height}px`,
                  }}
                >
                  <div className="iem-grid-line v1" />
                  <div className="iem-grid-line v2" />
                  <div className="iem-grid-line h1" />
                  <div className="iem-grid-line h2" />

                  {outputDimensions.width > 0 && (
                    <span className="iem-crop-dimensions">
                      {outputDimensions.width} × {outputDimensions.height} px
                    </span>
                  )}

                  {/* 4 Corner Handles (active in all aspect ratios) */}
                  {['nw', 'ne', 'sw', 'se'].map((h) => (
                    <div
                      key={h}
                      className={`iem-handle iem-handle-${h}`}
                      onPointerDown={(e) => handleResizePointerDown(h, e)}
                    />
                  ))}

                  {/* 4 Edge Handles (active in Free crop mode) */}
                  {aspect === 'free' &&
                    ['n', 's', 'e', 'w'].map((h) => (
                      <div
                        key={h}
                        className={`iem-handle iem-handle-${h}`}
                        onPointerDown={(e) => handleResizePointerDown(h, e)}
                      />
                    ))}
                </div>

                <div className="iem-stage-hint">
                  Drag image to pan • Scroll wheel to zoom • Drag handles to crop
                </div>
              </>
            )}
          </div>

          {/* Editor Toolbars */}
          <div className="iem-controls">
            {/* Zoom Row */}
            <div className="iem-control-row">
              <span className="iem-control-label">🔍 Zoom</span>
              <div className="iem-zoom-controls">
                <button
                  type="button"
                  className="iem-icon-btn"
                  onClick={() => applyZoom(zoom - ZOOM_STEP)}
                  disabled={!canEdit || zoom <= MIN_ZOOM}
                  title="Zoom out"
                >
                  −
                </button>
                <input
                  id="iem-zoom-range"
                  name="zoom"
                  type="range"
                  className="iem-slider"
                  min={MIN_ZOOM}
                  max={MAX_ZOOM}
                  step="0.02"
                  value={zoom}
                  disabled={!canEdit}
                  onChange={(e) => applyZoom(parseFloat(e.target.value))}
                  aria-label="Zoom level"
                />
                <button
                  type="button"
                  className="iem-icon-btn"
                  onClick={() => applyZoom(zoom + ZOOM_STEP)}
                  disabled={!canEdit || zoom >= MAX_ZOOM}
                  title="Zoom in"
                >
                  +
                </button>
                <span className="iem-value-pill">{zoom.toFixed(2)}x</span>
              </div>
            </div>

            {/* Aspect Ratio + Rotate & Flip Row */}
            <div className="iem-control-row" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <span className="iem-control-label">📐 Crop</span>
                <div className="iem-pill-group">
                  {ASPECT_OPTIONS.map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      className={`iem-icon-btn ${aspect === opt.key ? 'is-active' : ''}`}
                      onClick={() => handleSelectAspect(opt.key)}
                      disabled={!canEdit}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="iem-pill-group">
                <button
                  type="button"
                  className="iem-icon-btn"
                  onClick={handleRotateLeft}
                  disabled={!canEdit}
                  title="Rotate -90° counter-clockwise"
                >
                  ↺ -90°
                </button>
                <button
                  type="button"
                  className="iem-icon-btn"
                  onClick={handleRotateRight}
                  disabled={!canEdit}
                  title="Rotate +90° clockwise"
                >
                  ↻ +90°
                </button>
                <button
                  type="button"
                  className="iem-icon-btn"
                  onClick={handleFlipHorizontal}
                  disabled={!canEdit}
                  title="Flip horizontal"
                >
                  ⇆ Flip H
                </button>
                <button
                  type="button"
                  className="iem-icon-btn"
                  onClick={handleFlipVertical}
                  disabled={!canEdit}
                  title="Flip vertical"
                >
                  ⇅ Flip V
                </button>
              </div>
            </div>

            {/* Brightness & Contrast Adjustments */}
            <div className="iem-adjustments-grid">
              <div className="iem-adjustment-item">
                <label htmlFor="iem-brightness">☀️ Brightness</label>
                <input
                  id="iem-brightness"
                  type="range"
                  className="iem-slider"
                  min="50"
                  max="150"
                  step="1"
                  value={brightness}
                  disabled={!canEdit}
                  onChange={(e) => setBrightness(Number(e.target.value))}
                />
                <span className="iem-value-pill">{brightness}%</span>
              </div>
              <div className="iem-adjustment-item">
                <label htmlFor="iem-contrast">◐ Contrast</label>
                <input
                  id="iem-contrast"
                  type="range"
                  className="iem-slider"
                  min="50"
                  max="150"
                  step="1"
                  value={contrast}
                  disabled={!canEdit}
                  onChange={(e) => setContrast(Number(e.target.value))}
                />
                <span className="iem-value-pill">{contrast}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="iem-footer">
          <div className="iem-footer-left">
            <button
              type="button"
              className="iem-icon-btn"
              onClick={handleReset}
              disabled={!canEdit}
            >
              ↺ Reset All
            </button>
          </div>
          <div className="iem-footer-right">
            <button type="button" className="iem-btn-cancel" onClick={onCancel}>
              Cancel
            </button>
            {isUploadFlow && onUseOriginal && (
              <button
                type="button"
                className="iem-btn-skip"
                onClick={handleSkipUseOriginal}
              >
                Use Original / Skip
              </button>
            )}
            <button
              type="button"
              className="iem-btn-apply"
              onClick={handleApply}
              disabled={!canEdit}
            >
              {applyLabel || '✓ Apply Edited Image'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageEditorModal;
