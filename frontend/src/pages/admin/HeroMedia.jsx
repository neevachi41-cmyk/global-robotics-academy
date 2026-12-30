import React, { useEffect, useRef, useState } from 'react';
import { settingsAPI } from '../../services/api';
import { useToast } from '../../components/ToastProvider.jsx';
import './shared.css';

const DEFAULT_HERO_VIDEO = '/Mix workshops reel.mp4';
const DEFAULT_VIDEO_SETTINGS = {
  fit: 'cover',
  widthPct: 72,
  zoom: 1,
  positionX: 50,
  positionY: 50,
};

const MAX_UPLOAD_BYTES = 7 * 1024 * 1024; // 7 MB (safe under 10 MB API payload limit)

const HeroMedia = () => {
  const toast = useToast();
  const fileInputRef = useRef(null);
  const [heroVideoUrl, setHeroVideoUrl] = useState(DEFAULT_HERO_VIDEO);
  const [videoSettings, setVideoSettings] = useState(DEFAULT_VIDEO_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  useEffect(() => {
    settingsAPI
      .get()
      .then((res) => {
        if (res.data) {
          setHeroVideoUrl(res.data.heroVideoUrl || DEFAULT_HERO_VIDEO);
          if (res.data.heroVideoSettings) {
            setVideoSettings({ ...DEFAULT_VIDEO_SETTINGS, ...res.data.heroVideoSettings });
          }
        }
      })
      .catch((error) => {
        console.error('Error loading hero video settings:', error);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleVideoFileUpload = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    setUploadError('');
    if (!file) return;

    if (!file.type.startsWith('video/')) {
      const msg = 'Please select a valid video file (.mp4, .webm, or .mov).';
      setUploadError(msg);
      toast.error(msg);
      return;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      const mb = (file.size / (1024 * 1024)).toFixed(1);
      const msg = `Selected video is ${mb} MB. Direct upload supports clips up to 7 MB — compress it or paste a hosted .mp4 URL below.`;
      setUploadError(msg);
      toast.warning(msg);
      return;
    }

    setUploading(true);
    const reader = new FileReader();
    reader.onerror = () => {
      setUploading(false);
      toast.error('Could not read the video file.');
    };
    reader.onload = () => {
      setUploading(false);
      if (typeof reader.result === 'string') {
        setHeroVideoUrl(reader.result);
        toast.success('Video loaded! Adjust size & framing below, then click Save Hero Video.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleResetFraming = () => {
    setVideoSettings(DEFAULT_VIDEO_SETTINGS);
    toast.info('Reset video framing to default.');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!heroVideoUrl.trim()) {
      toast.error('Hero video URL or uploaded video clip is required.');
      return;
    }

    setSaving(true);
    try {
      await settingsAPI.update({
        heroVideoUrl: heroVideoUrl.trim(),
        heroPosterUrl: '',
        heroVideoSettings: videoSettings,
      });
      toast.success('Hero video & sizing updated on the live website!');
    } catch (error) {
      console.error('Error saving hero video:', error);
      toast.error(error.response?.data?.message || 'Error saving hero video. Check backend connection or video size.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="admin-loading">Loading hero video settings...</div>;
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header" style={{ flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2>Hero Section Video (Video Only)</h2>
          <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: '#64748b' }}>
            Upload or link the Home page hero video and customize its width, zoom, fit, and framing so it displays cleanly.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSave}
        style={{
          background: '#fff',
          padding: '24px',
          borderRadius: '14px',
          maxWidth: '920px',
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.08)',
        }}
      >
        {/* Live Hero Frame Preview */}
        <div style={{ marginBottom: '20px' }}>
          <span style={{ display: 'block', fontWeight: 700, marginBottom: '8px' }}>
            Live Hero Frame Preview (Desktop Framing)
          </span>
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: '320px',
              borderRadius: '14px',
              overflow: 'hidden',
              background: '#091322',
              border: '1px solid #cbd5e1',
            }}
          >
            {heroVideoUrl && (
              <video
                src={heroVideoUrl}
                autoPlay
                muted
                loop
                playsInline
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: `${100 - videoSettings.widthPct}%`,
                  width: `${videoSettings.widthPct}%`,
                  height: '100%',
                  objectFit: videoSettings.fit,
                  objectPosition: `${videoSettings.positionX}% ${videoSettings.positionY}%`,
                  transform: `scale(${videoSettings.zoom})`,
                  transformOrigin: `${videoSettings.positionX}% ${videoSettings.positionY}%`,
                  transition: 'all 0.2s ease',
                }}
              />
            )}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'linear-gradient(90deg, rgba(9, 12, 16, 0.92) 0%, rgba(9, 12, 16, 0.65) 45%, rgba(9, 12, 16, 0.15) 100%)',
                pointerEvents: 'none',
              }}
            />
            <div
              style={{
                position: 'relative',
                zIndex: 2,
                padding: '32px 28px',
                maxWidth: '420px',
                color: '#ffffff',
                pointerEvents: 'none',
              }}
            >
              <span
                style={{
                  display: 'inline-block',
                  padding: '4px 10px',
                  borderRadius: '999px',
                  background: 'rgba(56, 189, 248, 0.16)',
                  border: '1px solid rgba(56, 189, 248, 0.35)',
                  color: '#38bdf8',
                  fontSize: '10px',
                  fontWeight: 800,
                  marginBottom: '10px',
                }}
              >
                NATIONAL &amp; INTERNATIONAL COMPETITION PREPARATION
              </span>
              <h3 style={{ margin: '0 0 8px', fontSize: '1.55rem', lineHeight: 1.1, fontWeight: 800 }}>
                FROM CLASSROOM <span style={{ color: '#38bdf8' }}>TO COMPETITION.</span>
              </h3>
              <p style={{ margin: 0, fontSize: '0.8rem', color: '#cbd5e1', lineHeight: 1.45 }}>
                Video framing preview — adjust width, zoom, and position below until it fits perfectly.
              </p>
            </div>
          </div>
        </div>

        {/* Upload or URL */}
        <div className="form-group">
          <label htmlFor="hero-video-url">Upload Video File (.mp4 / .webm, up to 7 MB) or Paste Video URL</label>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '10px', alignItems: 'center' }}>
            <input
              ref={fileInputRef}
              id="hero-video-file"
              name="heroVideoFile"
              type="file"
              accept="video/mp4,video/webm,video/*"
              aria-label="Upload Hero Video File"
              style={{ display: 'none' }}
              onChange={handleVideoFileUpload}
            />
            <button
              type="button"
              className="btn-secondary"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
            >
              {uploading ? 'Loading Video...' : '🎥 Upload Video File'}
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setHeroVideoUrl(DEFAULT_HERO_VIDEO)}
            >
              🔄 Use Default Workshop Reel
            </button>
          </div>
          {uploadError && <span className="gra-field-error" style={{ marginBottom: '8px' }}>{uploadError}</span>}
          <input
            id="hero-video-url"
            name="heroVideoUrl"
            type="text"
            autoComplete="off"
            value={heroVideoUrl.startsWith('data:video') ? '[Uploaded Video Clip Ready]' : heroVideoUrl}
            onChange={(e) => setHeroVideoUrl(e.target.value)}
            placeholder="/Mix workshops reel.mp4 or https://.../hero.mp4"
            readOnly={heroVideoUrl.startsWith('data:video')}
          />
        </div>

        {/* Video Size, Fit, Zoom & Position Editor */}
        <div
          style={{
            marginTop: '18px',
            padding: '16px',
            borderRadius: '12px',
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
            <strong style={{ color: '#0f172a' }}>✂️ Edit Video Size &amp; Framing</strong>
            <button type="button" className="btn-secondary" onClick={handleResetFraming} style={{ padding: '5px 12px', fontSize: '0.8rem' }}>
              Reset Framing
            </button>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="hero-video-fit">Fit Mode</label>
              <select
                id="hero-video-fit"
                name="fit"
                value={videoSettings.fit}
                onChange={(e) => setVideoSettings((prev) => ({ ...prev, fit: e.target.value }))}
              >
                <option value="cover">Fill Frame Cleanly (Cover)</option>
                <option value="contain">Show Entire Video Without Cropping (Contain)</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="hero-video-width">Video Width on Desktop: <strong>{videoSettings.widthPct}%</strong></label>
              <input
                id="hero-video-width"
                name="widthPct"
                type="range"
                min="55"
                max="100"
                value={videoSettings.widthPct}
                onChange={(e) => setVideoSettings((prev) => ({ ...prev, widthPct: Number(e.target.value) }))}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="hero-video-zoom">Zoom Scale: <strong>{Math.round(videoSettings.zoom * 100)}%</strong></label>
              <input
                id="hero-video-zoom"
                name="zoom"
                type="range"
                min="0.6"
                max="1.5"
                step="0.05"
                value={videoSettings.zoom}
                onChange={(e) => setVideoSettings((prev) => ({ ...prev, zoom: Number(e.target.value) }))}
              />
            </div>
            <div className="form-group">
              <label htmlFor="hero-video-pos-x">
                Focus Position — Horizontal: <strong>{videoSettings.positionX}%</strong> &middot; Vertical: <strong>{videoSettings.positionY}%</strong>
              </label>
              <div style={{ display: 'flex', gap: '10px' }}>
                <input
                  id="hero-video-pos-x"
                  name="positionX"
                  type="range"
                  min="0"
                  max="100"
                  value={videoSettings.positionX}
                  onChange={(e) => setVideoSettings((prev) => ({ ...prev, positionX: Number(e.target.value) }))}
                  title="Horizontal position"
                />
                <input
                  id="hero-video-pos-y"
                  name="positionY"
                  type="range"
                  min="0"
                  max="100"
                  value={videoSettings.positionY}
                  onChange={(e) => setVideoSettings((prev) => ({ ...prev, positionY: Number(e.target.value) }))}
                  title="Vertical position"
                  aria-label="Vertical position"
                />
              </div>
            </div>
          </div>
        </div>

        <div style={{ marginTop: '20px' }}>
          <button type="submit" className="btn-primary gra-btn-progress" disabled={saving || uploading}>
            {saving ? 'Saving...' : 'Save Hero Video Settings'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default HeroMedia;
