"use client";

import React, { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent } from "./ui/card";
import { Switch } from "./ui/switch";

interface TimerControlPanelProps {
  onStart: () => void;
  onStop: () => void;
  onReset: () => void;
  isRunning: boolean;
  totalTime: number;
  warningTime: number;
  onTotalTimeChange: (time: number) => void;
  onWarningTimeChange: (time: number) => void;
  alarmEnabled: boolean;
  onAlarmEnabledChange: (enabled: boolean) => void;
}

const TimerControlPanel = ({
  onStart = () => {},
  onStop = () => {},
  onReset = () => {},
  isRunning = false,
  totalTime = 300, // 5 minutes in seconds
  warningTime = 60, // 1 minute in seconds
  onTotalTimeChange = () => {},
  onWarningTimeChange = () => {},
  alarmEnabled = true,
  onAlarmEnabledChange = () => {},
}: TimerControlPanelProps) => {
  const [totalMinutesInput, setTotalMinutesInput] = useState(
    Math.floor(totalTime / 60).toString(),
  );
  const [totalSecondsInput, setTotalSecondsInput] = useState(
    (totalTime % 60).toString(),
  );
  const [warningMinutesInput, setWarningMinutesInput] = useState(
    Math.floor(warningTime / 60).toString(),
  );
  const [warningSecondsInput, setWarningSecondsInput] = useState(
    (warningTime % 60).toString(),
  );

  // Update input fields when props change
  React.useEffect(() => {
    setTotalMinutesInput(Math.floor(totalTime / 60).toString());
    setTotalSecondsInput((totalTime % 60).toString());
  }, [totalTime]);

  React.useEffect(() => {
    setWarningMinutesInput(Math.floor(warningTime / 60).toString());
    setWarningSecondsInput((warningTime % 60).toString());
  }, [warningTime]);

  const handleTotalMinutesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setTotalMinutesInput(value);
    const minutes = parseInt(value) || 0;
    const seconds = parseInt(totalSecondsInput) || 0;
    onTotalTimeChange(minutes * 60 + seconds);
  };

  const handleTotalSecondsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setTotalSecondsInput(value);
    const minutes = parseInt(totalMinutesInput) || 0;
    const seconds = Math.min(parseInt(value) || 0, 59); // Cap at 59 seconds
    onTotalTimeChange(minutes * 60 + seconds);
  };

  const handleWarningMinutesChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const value = e.target.value;
    setWarningMinutesInput(value);
    const minutes = parseInt(value) || 0;
    const seconds = parseInt(warningSecondsInput) || 0;
    onWarningTimeChange(minutes * 60 + seconds);
  };

  const handleWarningSecondsChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const value = e.target.value;
    setWarningSecondsInput(value);
    const minutes = parseInt(warningMinutesInput) || 0;
    const seconds = Math.min(parseInt(value) || 0, 59); // Cap at 59 seconds
    onWarningTimeChange(minutes * 60 + seconds);
  };

  return (
    <Card className="w-full max-w-2xl mx-auto bg-white dark:bg-gray-800">
      <CardContent className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <Label>Total Speaking Time</Label>
            <div className="flex gap-2">
              <div className="flex-1">
                <Label htmlFor="totalMinutes" className="text-sm text-gray-600">
                  Minutes
                </Label>
                <Input
                  id="totalMinutes"
                  type="number"
                  min="0"
                  value={totalMinutesInput}
                  onChange={handleTotalMinutesChange}
                  className="w-full"
                  disabled={isRunning}
                />
              </div>
              <div className="flex-1">
                <Label htmlFor="totalSeconds" className="text-sm text-gray-600">
                  Seconds
                </Label>
                <Input
                  id="totalSeconds"
                  type="number"
                  min="0"
                  max="59"
                  value={totalSecondsInput}
                  onChange={handleTotalSecondsChange}
                  className="w-full"
                  disabled={isRunning}
                />
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Warning Threshold</Label>
            <div className="flex gap-2">
              <div className="flex-1">
                <Label
                  htmlFor="warningMinutes"
                  className="text-sm text-gray-600"
                >
                  Minutes
                </Label>
                <Input
                  id="warningMinutes"
                  type="number"
                  min="0"
                  value={warningMinutesInput}
                  onChange={handleWarningMinutesChange}
                  className="w-full"
                  disabled={isRunning}
                />
              </div>
              <div className="flex-1">
                <Label
                  htmlFor="warningSeconds"
                  className="text-sm text-gray-600"
                >
                  Seconds
                </Label>
                <Input
                  id="warningSeconds"
                  type="number"
                  min="0"
                  max="59"
                  value={warningSecondsInput}
                  onChange={handleWarningSecondsChange}
                  className="w-full"
                  disabled={isRunning}
                />
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Alarm Settings</Label>
            <div className="flex items-center space-x-2 pt-6">
              <Switch
                id="alarm-toggle"
                checked={alarmEnabled}
                onCheckedChange={onAlarmEnabledChange}
              />
              <Label htmlFor="alarm-toggle" className="text-sm">
                Play alarm sound
              </Label>
            </div>
          </div>
        </div>

        <div className="flex justify-center gap-4 mt-6">
          {!isRunning ? (
            <Button
              onClick={onStart}
              variant="default"
              size="lg"
              className="w-32"
            >
              Start
            </Button>
          ) : (
            <Button
              onClick={onStop}
              variant="destructive"
              size="lg"
              className="w-32"
            >
              Stop
            </Button>
          )}
          <Button
            onClick={onReset}
            variant="outline"
            size="lg"
            className="w-32"
            disabled={isRunning}
          >
            Reset
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default TimerControlPanel;
