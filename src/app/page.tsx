"use client";

import { useState, useEffect } from "react";
import CountdownTimer from "@/components/CountdownTimer";
import TimerControlPanel from "@/components/TimerControlPanel";

// Determine background color based on time remaining
const getBackgroundColor = (timeRemaining: number, warningTime: number) => {
  if (timeRemaining <= 0) {
    return "bg-red-600"; // Red when time expired
  } else if (timeRemaining <= warningTime) {
    return "bg-orange-500"; // Orange during warning period
  } else {
    return "bg-green-600"; // Green during normal time
  }
};

// Create beep sound using Web Audio API
const createBeep = (ctx: AudioContext) => {
  const oscillator = ctx.createOscillator();
  const gainNode = ctx.createGain();

  oscillator.type = "square";
  oscillator.frequency.setValueAtTime(800, ctx.currentTime);
  gainNode.gain.setValueAtTime(0.3, ctx.currentTime);

  oscillator.connect(gainNode);
  gainNode.connect(ctx.destination);

  oscillator.start();
  setTimeout(() => {
    oscillator.stop();
    ctx.close();
  }, 1000);

  console.log("Fallback beep played successfully");
};

export default function Home() {
  // State for timer settings and status
  const [totalTime, setTotalTime] = useState(300); // 5 minutes in seconds
  const [warningTime, setWarningTime] = useState(60); // 1 minute warning in seconds
  const [timeRemaining, setTimeRemaining] = useState(totalTime);
  const [isRunning, setIsRunning] = useState(false);
  const [timerStatus, setTimerStatus] = useState("normal"); // normal, warning, expired
  const [playAlarm, setPlayAlarm] = useState(false);
  const [alarmEnabled, setAlarmEnabled] = useState(true);

  // Effect to handle the countdown
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isRunning) {
      interval = setInterval(() => {
        setTimeRemaining((prevTime) => {
          const newTime = prevTime - 1;

          // Update timer status based on remaining time
          if (newTime <= 0 && prevTime > 0) {
            // Just crossed zero - trigger alarm
            console.log("Timer reached zero, triggering alarm");
            setPlayAlarm(true);
            setTimerStatus("expired");
          } else if (
            newTime <= warningTime &&
            newTime > 0 &&
            timerStatus === "normal"
          ) {
            setTimerStatus("warning");
          }

          return newTime;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, warningTime, timerStatus]);

  // Handle timer start (resume from current position)
  const startTimer = () => {
    setIsRunning(true);
  };

  // Handle timer stop (pause)
  const stopTimer = () => {
    setIsRunning(false);
  };

  // Handle timer reset
  const resetTimer = () => {
    setIsRunning(false);
    setTimeRemaining(totalTime);
    setTimerStatus("normal");
    setPlayAlarm(false);
  };

  // Update remaining time when total time changes and timer is not running
  useEffect(() => {
    if (!isRunning) {
      setTimeRemaining(totalTime);
      setTimerStatus("normal");
    }
  }, [totalTime]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      // Prevent default behavior and handle shortcuts
      if (event.code === "Space") {
        event.preventDefault();
        if (isRunning) {
          stopTimer();
        } else {
          startTimer();
        }
      } else if (event.code === "Enter") {
        event.preventDefault();
        resetTimer();
      }
    };

    // Add event listener
    window.addEventListener("keydown", handleKeyPress);

    // Cleanup
    return () => {
      window.removeEventListener("keydown", handleKeyPress);
    };
  }, [isRunning]);

  // Handle alarm functionality
  useEffect(() => {
    let audio: HTMLAudioElement | null = null;

    if (playAlarm && alarmEnabled) {
      console.log("Alarm triggered, attempting to play sound");

      // Create audio context first for better Firefox compatibility
      const playFallbackBeep = () => {
        try {
          const context = new (window.AudioContext ||
            (window as any).webkitAudioContext)();

          // Resume context if suspended (required for Firefox)
          if (context.state === "suspended") {
            context.resume().then(() => {
              createBeep(context);
            });
          } else {
            createBeep(context);
          }
        } catch (audioError) {
          console.error("Failed to create audio context:", audioError);
          // Final fallback - try browser alert
          alert("Time's up!");
        }
      };

      // Try to play audio file first
      audio = new Audio("/alarm.mp3");
      audio.volume = 0.5;

      // For Firefox compatibility, try to load the audio first
      audio.load();

      const playPromise = audio.play();

      if (playPromise !== undefined) {
        playPromise.catch((e) => {
          console.log("Audio file playback failed, using fallback beep:", e);
          playFallbackBeep();
        });
      } else {
        // Older browsers that don't return a promise
        audio.addEventListener("error", () => {
          console.log("Audio file error, using fallback beep");
          playFallbackBeep();
        });
      }

      // Reset alarm after playing
      setTimeout(() => {
        setPlayAlarm(false);
      }, 2000);
    } else if (playAlarm && !alarmEnabled) {
      console.log("Alarm triggered but disabled by user");
      // Reset alarm immediately if disabled
      setTimeout(() => {
        setPlayAlarm(false);
      }, 100);
    }

    return () => {
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
    };
  }, [playAlarm, alarmEnabled]);

  return (
    <main
      className={`flex min-h-screen flex-col items-center justify-center p-4 ${getBackgroundColor(timeRemaining, warningTime)} transition-colors duration-500`}
    >
      <div className="w-full max-w-4xl flex flex-col items-center gap-8">
        <h1 className="text-3xl font-bold mb-4 text-white drop-shadow-lg">
          Speaker Timer
        </h1>

        <CountdownTimer
          timeRemaining={timeRemaining}
          warningThreshold={warningTime}
          isRunning={isRunning}
          isExpired={timeRemaining <= 0}
        />

        <TimerControlPanel
          totalTime={totalTime}
          warningTime={warningTime}
          isRunning={isRunning}
          onStart={startTimer}
          onStop={stopTimer}
          onReset={resetTimer}
          onTotalTimeChange={setTotalTime}
          onWarningTimeChange={setWarningTime}
          alarmEnabled={alarmEnabled}
          onAlarmEnabledChange={setAlarmEnabled}
        />
      </div>
    </main>
  );
}
