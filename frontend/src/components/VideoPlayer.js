import React, { useRef, useEffect, useState, useCallback } from 'react';
import Draggable from 'react-draggable';
import './VideoPlayer.css';
import axios from 'axios';
import Hls from 'hls.js';

const VideoPlayer = ({ rtspUrl, overlays, onOverlayUpdate, selectedOverlay, onSelectOverlay }) => {
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const hlsRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(1);
  const [videoUrl, setVideoUrl] = useState('');
  const [resizingOverlay, setResizingOverlay] = useState(null);
  const [resizeStart, setResizeStart] = useState(null);
  const [videoError, setVideoError] = useState(null);

  // Convert RTSP URL to a browser-compatible format
  useEffect(() => {
    if (rtspUrl) {
      if (rtspUrl.startsWith('rtsp://')) {
        setVideoUrl('');
        setVideoError('RTSP URLs need to be converted. Please use RTSP.me or provide an HLS/MP4 URL.');
      } else if (rtspUrl.startsWith('http://') || rtspUrl.startsWith('https://')) {
        setVideoUrl(rtspUrl);
        setVideoError(null);
      } else {
        setVideoUrl('');
        setVideoError(null);
      }
    } else {
      setVideoUrl('');
      setVideoError(null);
    }
  }, [rtspUrl]);

  const handlePlay = () => {
    if (videoRef.current) {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const handlePause = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
    }
  };

  const updateOverlay = useCallback(async (overlayId, updates) => {
    try {
      const overlay = overlays.find(o => o._id === overlayId);
      const updatedOverlay = { ...overlay, ...updates };
      
      await axios.put(`/api/overlays/${overlayId}`, updatedOverlay);
      onOverlayUpdate(updatedOverlay);
    } catch (error) {
      console.error('Error updating overlay:', error);
    }
  }, [overlays, onOverlayUpdate]);

  const handleOverlayDrag = (overlayId, position) => {
    if (!resizingOverlay) {
      updateOverlay(overlayId, { position });
    }
  };

  const handleOverlayDragMove = (overlayId, position) => {
    if (!resizingOverlay) {
      // Update local state immediately for real-time feedback
      const overlay = overlays.find(o => o._id === overlayId);
      if (overlay) {
        const updatedOverlay = { ...overlay, position };
        onOverlayUpdate(updatedOverlay);
      }
    }
  };

  const handleResizeStart = useCallback((e, overlayId) => {
    e.stopPropagation();
    e.preventDefault();
    const overlay = overlays.find(o => o._id === overlayId);
    if (overlay) {
      setResizingOverlay(overlayId);
      setResizeStart({
        startX: e.clientX,
        startY: e.clientY,
        startWidth: overlay.size.width,
        startHeight: overlay.size.height
      });
    }
  }, [overlays]);

  const handleResizeMove = useCallback((e) => {
    if (resizingOverlay && resizeStart) {
      e.preventDefault();
      const deltaX = e.clientX - resizeStart.startX;
      const deltaY = e.clientY - resizeStart.startY;
      
      const newWidth = Math.max(50, Math.min(800, resizeStart.startWidth + deltaX));
      const newHeight = Math.max(30, Math.min(600, resizeStart.startHeight + deltaY));
      
      const overlay = overlays.find(o => o._id === resizingOverlay);
      if (overlay) {
        const updatedOverlay = { ...overlay, size: { width: newWidth, height: newHeight } };
        onOverlayUpdate(updatedOverlay);
      }
    }
  }, [resizingOverlay, resizeStart, overlays, onOverlayUpdate]);

  const handleResizeStop = useCallback(async () => {
    if (resizingOverlay) {
      const overlay = overlays.find(o => o._id === resizingOverlay);
      if (overlay) {
        await updateOverlay(resizingOverlay, { size: overlay.size });
      }
      setResizingOverlay(null);
      setResizeStart(null);
    }
  }, [resizingOverlay, overlays, updateOverlay]);

  useEffect(() => {
    if (resizingOverlay) {
      document.addEventListener('mousemove', handleResizeMove);
      document.addEventListener('mouseup', handleResizeStop);
      return () => {
        document.removeEventListener('mousemove', handleResizeMove);
        document.removeEventListener('mouseup', handleResizeStop);
      };
    }
  }, [resizingOverlay, handleResizeMove, handleResizeStop]);

  // Setup HLS or regular video playback
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !videoUrl) {
      // Cleanup if no video URL
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
      return;
    }

    // Cleanup previous HLS instance
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    // Check if URL is HLS (.m3u8)
    if (videoUrl.includes('.m3u8') || videoUrl.includes('application/x-mpegURL')) {
      if (Hls.isSupported()) {
        const hls = new Hls({
          enableWorker: true,
          lowLatencyMode: false,
        });
        
        hls.loadSource(videoUrl);
        hls.attachMedia(video);
        
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          console.log('HLS manifest parsed, ready to play');
          setVideoError(null);
        });

        hls.on(Hls.Events.ERROR, (event, data) => {
          console.error('HLS error:', data);
          if (data.fatal) {
            switch (data.type) {
              case Hls.ErrorTypes.NETWORK_ERROR:
                setVideoError('Network error. Please check the URL and try again.');
                break;
              case Hls.ErrorTypes.MEDIA_ERROR:
                setVideoError('Media error. The video format may not be supported.');
                break;
              default:
                setVideoError('Error loading video. Please check the URL.');
                hls.destroy();
                break;
            }
          }
        });

        hlsRef.current = hls;
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        // Native HLS support (Safari)
        video.src = videoUrl;
        setVideoError(null);
      } else {
        setVideoError('HLS is not supported in this browser.');
      }
    } else {
      // Regular video (MP4, WebM, etc.)
      video.src = videoUrl;
      setVideoError(null);
    }

    // Handle video errors
    const handleError = (e) => {
      console.error('Video error:', e);
      const error = video.error;
      if (error) {
        switch (error.code) {
          case error.MEDIA_ERR_ABORTED:
            setVideoError('Video playback was aborted.');
            break;
          case error.MEDIA_ERR_NETWORK:
            setVideoError('Network error. Please check your connection and the video URL.');
            break;
          case error.MEDIA_ERR_DECODE:
            setVideoError('Video decode error. The format may not be supported.');
            break;
          case error.MEDIA_ERR_SRC_NOT_SUPPORTED:
            setVideoError('Video format not supported. Try using MP4 or HLS (.m3u8) format.');
            break;
          default:
            setVideoError('Error loading video. Please check the URL and format.');
        }
      }
    };

    video.addEventListener('error', handleError);

    return () => {
      video.removeEventListener('error', handleError);
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [videoUrl]);

  const getContainerDimensions = () => {
    if (containerRef.current) {
      return {
        width: containerRef.current.offsetWidth,
        height: containerRef.current.offsetHeight
      };
    }
    return { width: 0, height: 0 };
  };

  return (
    <div ref={containerRef} className="video-player-container">
      <div className="video-wrapper">
        {videoUrl ? (
          <>
            <video
              ref={videoRef}
              className="video-element"
              controls={false}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              crossOrigin="anonymous"
            />
            {videoError && (
              <div className="video-error-message">
                <p>⚠️ {videoError}</p>
                <p className="error-hint">Try using a different URL or format (MP4, HLS .m3u8)</p>
              </div>
            )}
          </>
        ) : rtspUrl && rtspUrl.startsWith('rtsp://') ? (
          <div className="video-placeholder">
            <p>RTSP URL Detected</p>
            <p className="placeholder-hint">RTSP URLs need to be converted for browser playback</p>
            <p className="placeholder-hint-small">
              Please use a service like <a href="https://rtsp.me" target="_blank" rel="noopener noreferrer">RTSP.me</a> to convert your RTSP stream,
              or provide an HLS/MP4 URL directly in Settings.
            </p>
            <p className="placeholder-hint-small">
              Current RTSP URL: <code>{rtspUrl}</code>
            </p>
          </div>
        ) : (
          <div className="video-placeholder">
            <p>No video source configured</p>
            <p className="placeholder-hint">Please configure RTSP URL or Video URL in Settings</p>
            <p className="placeholder-hint-small">
              You can use RTSP.me to convert RTSP streams, or provide an HLS/MP4 URL directly.
            </p>
          </div>
        )}

        {/* Render overlays */}
        {overlays.map((overlay) => {
          const containerDims = getContainerDimensions();
          const isSelected = selectedOverlay?._id === overlay._id;
          
          return (
            <Draggable
              key={overlay._id}
              position={overlay.position}
              onStart={() => {
                if (resizingOverlay !== overlay._id) {
                  setResizingOverlay(null);
                }
              }}
              onDrag={(e, data) => {
                // Real-time position update during drag
                if (resizingOverlay !== overlay._id) {
                  handleOverlayDragMove(overlay._id, { x: data.x, y: data.y });
                }
              }}
              onStop={(e, data) => {
                // Final position save to backend
                if (resizingOverlay !== overlay._id) {
                  handleOverlayDrag(overlay._id, { x: data.x, y: data.y });
                }
              }}
              handle={`.overlay-handle-${overlay._id}`}
              disabled={resizingOverlay === overlay._id}
            >
              <div
                className={`overlay-item ${isSelected ? 'selected' : ''}`}
                onClick={() => onSelectOverlay(overlay)}
                style={{
                  position: 'absolute',
                  width: overlay.size.width,
                  height: overlay.size.height,
                  cursor: 'move',
                  zIndex: isSelected ? 1000 : 100
                }}
              >
                <div
                  className={`overlay-content overlay-handle-${overlay._id} ${overlay.type === 'image' ? 'image-overlay-container' : ''}`}
                  style={{
                    width: '100%',
                    height: '100%',
                    ...overlay.style
                  }}
                >
                  {overlay.type === 'text' ? (
                    <div className="text-overlay">{overlay.content}</div>
                  ) : (
                    <img
                      src={overlay.content}
                      alt="Overlay"
                      className="image-overlay"
                      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                      onError={(e) => {
                        e.target.style.display = 'none';
                        const errorDiv = document.createElement('div');
                        errorDiv.className = 'image-error';
                        errorDiv.textContent = 'Image failed to load';
                        e.target.parentElement.appendChild(errorDiv);
                      }}
                    />
                  )}
                  {isSelected && (
                    <div
                      className="resize-handle"
                      onMouseDown={(e) => handleResizeStart(e, overlay._id)}
                      style={{
                        position: 'absolute',
                        right: 0,
                        bottom: 0,
                        width: '20px',
                        height: '20px',
                        background: '#4a90e2',
                        cursor: 'nwse-resize',
                        borderRadius: '4px 0 0 0',
                        zIndex: 1001,
                        pointerEvents: 'auto'
                      }}
                    />
                  )}
                </div>
              </div>
            </Draggable>
          );
        })}
      </div>

      <div className="video-controls">
        <button onClick={isPlaying ? handlePause : handlePlay}>
          {isPlaying ? '⏸ Pause' : '▶ Play'}
        </button>
        <div className="volume-control">
          <label>Volume:</label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={volume}
            onChange={handleVolumeChange}
          />
          <span>{Math.round(volume * 100)}%</span>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;
