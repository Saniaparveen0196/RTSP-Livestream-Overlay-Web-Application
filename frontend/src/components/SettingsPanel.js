import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './SettingsPanel.css';

const SettingsPanel = ({ rtspUrl, onSettingsUpdate, onClearVideo }) => {
  const [url, setUrl] = useState(rtspUrl);
  const [saving, setSaving] = useState(false);
  const [clearing, setClearing] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axios.post('/api/settings', { rtsp_url: url });
      onSettingsUpdate(url);
      alert('Settings saved successfully!');
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleClear = async () => {
    setClearing(true);
    try {
      await onClearVideo();
      setUrl('');
    } catch (error) {
      console.error('Error clearing video:', error);
    } finally {
      setClearing(false);
    }
  };

  useEffect(() => {
    setUrl(rtspUrl);
  }, [rtspUrl]);

  return (
    <div className="settings-panel">
      <div className="settings-content">
        <h2>Settings</h2>
        <form onSubmit={handleSave}>
          <div className="form-group">
            <label htmlFor="rtsp-url">RTSP URL or Video URL:</label>
            <input
              id="rtsp-url"
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="rtsp://example.com/stream or https://example.com/video.mp4"
              className="url-input"
            />
            <p className="help-text">
              <strong>Note:</strong> RTSP URLs need to be converted to HLS/WebRTC for browser playback.
              You can use services like <a href="https://rtsp.me" target="_blank" rel="noopener noreferrer">RTSP.me</a> or provide an HLS/MP4 URL directly.
            </p>
          </div>
          <div className="form-actions">
            <button type="submit" className="save-btn" disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </button>
            {rtspUrl && (
              <button 
                type="button" 
                className="clear-btn" 
                onClick={handleClear}
                disabled={clearing}
              >
                {clearing ? 'Clearing...' : 'Clear Video & Overlays'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default SettingsPanel;
