import React, { useCallback, useEffect, useRef } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import VideoPlayer from '../components/common/VideoPlayer';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

export default function Watch() {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();

  const lastSentAtRef = useRef(0);
  const latestProgressRef = useRef({
    progressSeconds: location.state?.startAtSeconds ?? 10,
    durationSeconds: location.state?.video?.durationSeconds ?? 120,
  });

  const streamUrl =
    location.state?.videoSrc ||
    location.state?.video?.videoUrl ||
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';

  const sendProgress = useCallback(
    async (progressSeconds, durationSeconds, force = false) => {
      const numericVideoId = Number(id);
      if (!numericVideoId) return;

      const now = Date.now();
      if (!force && now - lastSentAtRef.current < 5000) return;
      lastSentAtRef.current = now;

      const token =
        localStorage.getItem('accessToken') ||
        localStorage.getItem('token') ||
        '';

      try {
        await fetch(`${API_BASE_URL}/api/library/progress`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            videoId: Number(id),
            progressSeconds: Math.floor(currentSec),
            durationSeconds: Math.floor(totalSec),
          }),
        });
      } catch (err) {
        console.error('Failed to save watch progress:', err);
      }
    },
    [id]
  );

  useEffect(() => {
    sendProgress(
      latestProgressRef.current.progressSeconds,
      latestProgressRef.current.durationSeconds,
      true
    );

    return () => {
      sendProgress(
        latestProgressRef.current.progressSeconds,
        latestProgressRef.current.durationSeconds,
        true
      );
    };
  }, [sendProgress]);

  const handleProgressUpdate = (currentTime, duration) => {
    latestProgressRef.current = {
      progressSeconds: currentTime ?? 0,
      durationSeconds: duration ?? latestProgressRef.current.durationSeconds,
    };
    sendProgress(
      latestProgressRef.current.progressSeconds,
      latestProgressRef.current.durationSeconds,
      false
    );
  };

  return (
    <VideoPlayer
      videoSrc={streamUrl}
      startAtSeconds={location.state?.startAtSeconds ?? 0}
      onProgress={handleProgressUpdate}
      onBack={() => {
        sendProgress(
          latestProgressRef.current.progressSeconds,
          latestProgressRef.current.durationSeconds,
          true
        );
        navigate(-1);
      }}
    />
  );
}