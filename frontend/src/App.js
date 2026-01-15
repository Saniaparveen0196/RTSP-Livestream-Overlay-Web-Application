import React, { useState, useEffect } from 'react';
import VideoPlayer from './components/VideoPlayer';
import OverlayManager from './components/OverlayManager';
import SettingsPanel from './components/SettingsPanel';
import './App.css';

function App() {
  const [overlays, setOverlays] = useState([]);
  const [rtspUrl, setRtspUrl] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [selectedOverlay, setSelectedOverlay] = useState(null);

  useEffect(() => {
    fetchOverlays();
    fetchSettings();
  }, []);

  const fetchOverlays = async () => {
    try {
      const response = await fetch('/api/overlays');
      const data = await response.json();
      setOverlays(data);
    } catch (error) {
      console.error('Error fetching overlays:', error);
    }
  };

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/settings');
      const data = await response.json();
      if (data.rtsp_url) {
        setRtspUrl(data.rtsp_url);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const handleOverlayUpdate = (updatedOverlay) => {
    setOverlays(prev => 
      prev.map(overlay => 
        overlay._id === updatedOverlay._id ? updatedOverlay : overlay
      )
    );
  };

  const handleOverlayDelete = (overlayId) => {
    setOverlays(prev => prev.filter(overlay => overlay._id !== overlayId));
    if (selectedOverlay?._id === overlayId) {
      setSelectedOverlay(null);
    }
  };

  const handleOverlayCreate = (newOverlay) => {
    setOverlays(prev => [...prev, newOverlay]);
  };

  const handleSettingsUpdate = (newRtspUrl) => {
    setRtspUrl(newRtspUrl);
  };

  const handleClearVideo = async () => {
    if (window.confirm('Are you sure you want to clear the video and delete all overlays? This action cannot be undone.')) {
      try {
        // Clear settings
        await fetch('/api/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ rtsp_url: '' })
        });

        // Delete all overlays
        await fetch('/api/overlays', {
          method: 'DELETE'
        });

        // Update UI
        setRtspUrl('');
        setOverlays([]);
        setSelectedOverlay(null);
        alert('Video and all overlays cleared successfully!');
      } catch (error) {
        console.error('Error clearing video:', error);
        alert('Failed to clear video and overlays');
      }
    }
  };

  return (
    <div className="App">
      <header className="app-header">
        <h1>RTSP Livestream Overlay</h1>
        <button 
          className="settings-btn"
          onClick={() => setShowSettings(!showSettings)}
        >
          {showSettings ? 'Hide' : 'Add'}
        </button>
      </header>

      {showSettings && (
        <SettingsPanel
          rtspUrl={rtspUrl}
          onSettingsUpdate={handleSettingsUpdate}
          onClearVideo={handleClearVideo}
        />
      )}

      <div className="main-container">
        <div className="video-container">
          <VideoPlayer
            rtspUrl={rtspUrl}
            overlays={overlays}
            onOverlayUpdate={handleOverlayUpdate}
            selectedOverlay={selectedOverlay}
            onSelectOverlay={setSelectedOverlay}
          />
        </div>

        <div className="sidebar">
          <OverlayManager
            overlays={overlays}
            onOverlayCreate={handleOverlayCreate}
            onOverlayUpdate={handleOverlayUpdate}
            onOverlayDelete={handleOverlayDelete}
            selectedOverlay={selectedOverlay}
            onSelectOverlay={setSelectedOverlay}
          />
        </div>
      </div>
    </div>
  );
}

export default App;
