import React, { useEffect, useState } from 'react';
import { settingsAPI } from '../../services/api';
import ImageInput from '../../components/admin/ImageInput';
import './shared.css';

const HeroMedia = () => {
  const [heroVideoUrl, setHeroVideoUrl] = useState('/Mix workshops reel.mp4');
  const [heroPosterUrl, setHeroPosterUrl] = useState('/robot_image_1.webp');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    settingsAPI
      .get()
      .then((res) => {
        if (res.data) {
          setHeroVideoUrl(res.data.heroVideoUrl || '');
          setHeroPosterUrl(res.data.heroPosterUrl || '/robot_image_1.webp');
        }
      })
      .catch((error) => {
        console.error('Error loading site media settings:', error);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await settingsAPI.update({ heroVideoUrl, heroPosterUrl });
      alert('Hero background media updated successfully.');
    } catch (error) {
      console.error('Error saving hero media:', error);
      alert('Error saving hero media. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="admin-loading">Loading hero media settings...</div>;
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h2>Hero Background Video &amp; Poster</h2>
      </div>

      <form
        onSubmit={handleSave}
        style={{
          background: '#fff',
          padding: '24px',
          borderRadius: '10px',
          maxWidth: '720px',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
        }}
      >
        <div className="form-group">
          <label>Hero Background Video URL (.mp4 / .webm)</label>
          <input
            type="text"
            value={heroVideoUrl}
            onChange={(e) => setHeroVideoUrl(e.target.value)}
            placeholder="https://example.com/hero-robotics.mp4 or /hero-video.mp4"
          />
          <small style={{ display: 'block', marginTop: '6px', color: '#64748b' }}>
            Paste a direct .mp4 / .webm URL (or place a video in public/ as /hero-video.mp4). When empty, the poster backdrop is displayed.
          </small>
        </div>

        <ImageInput
          label="Fallback Poster / Backdrop Image"
          value={heroPosterUrl}
          onChange={setHeroPosterUrl}
          placeholder="/robot_image_1.webp"
        />

        <div style={{ marginTop: '20px' }}>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Hero Media'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default HeroMedia;
