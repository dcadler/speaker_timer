"use client";

import React, { useEffect, useRef } from "react";

interface AudioAlertProps {
  isTimeExpired: boolean;
  onAlarmPlayed?: () => void;
  audioSrc?: string;
}

const AudioAlert: React.FC<AudioAlertProps> = ({
  isTimeExpired = false,
  onAlarmPlayed = () => {},
  audioSrc = "/alarm.mp3",
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasPlayedRef = useRef(false);

  useEffect(() => {
    // Create audio element if it doesn't exist
    if (!audioRef.current) {
      audioRef.current = new Audio(audioSrc);
    }

    // Play alarm when time expires, but only once
    if (isTimeExpired && !hasPlayedRef.current) {
      audioRef.current
        .play()
        .then(() => {
          hasPlayedRef.current = true;
          onAlarmPlayed();
        })
        .catch((error) => {
          console.error("Error playing audio alert:", error);
        });
    }

    // Reset the played state when timer is no longer expired
    if (!isTimeExpired) {
      hasPlayedRef.current = false;
    }

    // Cleanup function
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
    };
  }, [isTimeExpired, audioSrc, onAlarmPlayed]);

  // This component doesn't render anything visible
  return null;
};

export default AudioAlert;
