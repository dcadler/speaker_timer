"use client";

import React from "react";

interface CountdownTimerProps {
  timeRemaining: number; // Time remaining in seconds
  warningThreshold: number; // Warning threshold in seconds
  isRunning: boolean; // Whether the timer is running
  isExpired: boolean; // Whether the timer has expired
}

const CountdownTimer = ({
  timeRemaining = 300, // Default 5 minutes
  warningThreshold = 60, // Default 1 minute warning
  isRunning = false,
  isExpired = false,
}: CountdownTimerProps) => {
  // Format time as MM:SS
  const formatTime = (seconds: number) => {
    const isNegative = seconds < 0;
    const absSeconds = Math.abs(seconds);
    const minutes = Math.floor(absSeconds / 60);
    const remainingSeconds = Math.floor(absSeconds % 60);

    return `${isNegative ? "-" : ""}${minutes.toString().padStart(2, "0")}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  return (
    <div className="w-full h-full min-h-[400px] flex items-center justify-center rounded-xl bg-white/10 backdrop-blur-sm p-8">
      <div className="text-center">
        <div className="text-[16rem] font-black text-white tracking-tight font-mono leading-none drop-shadow-2xl">
          {formatTime(timeRemaining)}
        </div>
        <div className="mt-6 text-4xl font-bold text-white drop-shadow-lg">
          {isRunning
            ? isExpired
              ? "TIME EXPIRED!"
              : "TIME REMAINING"
            : "TIMER PAUSED"}
        </div>
      </div>
    </div>
  );
};

export default CountdownTimer;
