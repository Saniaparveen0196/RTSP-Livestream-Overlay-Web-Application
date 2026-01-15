import React, { useState } from 'react';
import axios from 'axios';
import './OverlayManager.css';

const OverlayManager = ({
  overlays,
  onOverlayCreate,
  onOverlayUpdate,
  onOverlayDelete,
  selectedOverlay,
  onSelectOverlay
}) => {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    type: 'text',
    content: '',
    position: { x: 100, y: 100 },
    size: { width: 200, height: 50 },
    style: {}
  });

  const handleCreateOverlay = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('/api/overlays', formData);
      onOverlayCreate(response.data);
      setFormData({
        type: 'text',
        content: '',
        position: { x: 100, y: 100 },
        size: { width: 200, height: 50 },
        style: {}
      });
      setShowCreateForm(false);
    } catch (error) {
      console.error('Error creating overlay:', error);
      alert('Failed to create overlay');
    }
  };

  const handleDeleteOverlay = async (overlayId) => {
    if (window.confirm('Are you sure you want to delete this overlay?')) {
      try {
        await axios.delete(`/api/overlays/${overlayId}`);
        onOverlayDelete(overlayId);
      } catch (error) {
        console.error('Error deleting overlay:', error);
        alert('Failed to delete overlay');
      }
    }
  };

  const handleUpdateOverlay = async (overlayId, updates) => {
    try {
      const overlay = overlays.find(o => o._id === overlayId);
      const updatedOverlay = { ...overlay, ...updates };
      await axios.put(`/api/overlays/${overlayId}`, updatedOverlay);
      onOverlayUpdate(updatedOverlay);
    } catch (error) {
      console.error('Error updating overlay:', error);
      alert('Failed to update overlay');
    }
  };

  return (
    <div className="overlay-manager">
      <div className="overlay-manager-header">
        <h2>Overlays</h2>
        <button
          className="add-overlay-btn"
          onClick={() => setShowCreateForm(!showCreateForm)}
        >
          {showCreateForm ? '−' : '+ Add Overlay'}
        </button>
      </div>

      {showCreateForm && (
        <form className="create-overlay-form" onSubmit={handleCreateOverlay}>
          <div className="form-group">
            <label>Type:</label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
            >
              <option value="text">Text</option>
              <option value="image">Image</option>
            </select>
          </div>

          <div className="form-group">
            <label>{formData.type === 'text' ? 'Text Content:' : 'Image URL:'}</label>
            <input
              type="text"
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              placeholder={formData.type === 'text' ? 'Enter text...' : 'Enter image URL...'}
              required
            />
          </div>

          <div className="form-group">
            <label>Position X:</label>
            <input
              type="number"
              value={formData.position.x}
              onChange={(e) => setFormData({
                ...formData,
                position: { ...formData.position, x: parseInt(e.target.value) }
              })}
            />
          </div>

          <div className="form-group">
            <label>Position Y:</label>
            <input
              type="number"
              value={formData.position.y}
              onChange={(e) => setFormData({
                ...formData,
                position: { ...formData.position, y: parseInt(e.target.value) }
              })}
            />
          </div>

          <div className="form-group">
            <label>Width:</label>
            <input
              type="number"
              value={formData.size.width}
              onChange={(e) => setFormData({
                ...formData,
                size: { ...formData.size, width: parseInt(e.target.value) }
              })}
              min="50"
            />
          </div>

          <div className="form-group">
            <label>Height:</label>
            <input
              type="number"
              value={formData.size.height}
              onChange={(e) => setFormData({
                ...formData,
                size: { ...formData.size, height: parseInt(e.target.value) }
              })}
              min="30"
            />
          </div>

          <button type="submit" className="submit-btn">Create Overlay</button>
          <button
            type="button"
            className="cancel-btn"
            onClick={() => setShowCreateForm(false)}
          >
            Cancel
          </button>
        </form>
      )}

      <div className="overlays-list">
        {overlays.length === 0 ? (
          <p className="no-overlays">No overlays created yet</p>
        ) : (
          overlays.map((overlay) => (
            <div
              key={overlay._id}
              className={`overlay-item-card ${selectedOverlay?._id === overlay._id ? 'selected' : ''}`}
              onClick={() => onSelectOverlay(overlay)}
            >
              <div className="overlay-item-header">
                <span className="overlay-type-badge">{overlay.type}</span>
                <button
                  className="delete-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteOverlay(overlay._id);
                  }}
                >
                  ×
                </button>
              </div>
              <div className="overlay-item-content">
                {overlay.type === 'text' ? (
                  <p className="overlay-text-preview">{overlay.content}</p>
                ) : (
                  <div className="overlay-image-preview">
                    <img src={overlay.content} alt="Preview" onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'block';
                    }} />
                    <span style={{ display: 'none' }}>Invalid URL</span>
                  </div>
                )}
              </div>
              <div className="overlay-item-info">
                <span>Position: ({overlay.position.x}, {overlay.position.y})</span>
                <span>Size: {overlay.size.width} × {overlay.size.height}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default OverlayManager;
