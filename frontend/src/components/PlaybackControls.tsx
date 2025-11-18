import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Slider } from "./ui/slider";
import { Play, Pause, RotateCcw } from "lucide-react";

interface PlaybackControlsProps {
  isVisible: boolean;
}

export function PlaybackControls({ isVisible }: PlaybackControlsProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const maxTime = 100; // Represents 100% of simulation time

  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setCurrentTime((prev) => {
        if (prev >= maxTime) {
          setIsPlaying(false);
          return maxTime;
        }
        return prev + 1;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isPlaying]);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const handleSliderChange = (value: number[]) => {
    setCurrentTime(value[0]);
    setIsPlaying(false);
  };

  const formatTime = (time: number) => {
    const hours = Math.floor((time / maxTime) * 24);
    const minutes = Math.floor(((time / maxTime) * 24 * 60) % 60);
    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
  };

  if (!isVisible) return null;

  return (
    <div className="w-full h-full bg-card border-t border-border p-4 flex items-center gap-4">
      <Button
        variant="outline"
        size="icon"
        onClick={handleReset}
        className="shrink-0"
      >
        <RotateCcw className="h-4 w-4" />
      </Button>

      <Button
        variant="default"
        size="icon"
        onClick={handlePlayPause}
        className="shrink-0"
      >
        {isPlaying ? (
          <Pause className="h-4 w-4" />
        ) : (
          <Play className="h-4 w-4" />
        )}
      </Button>

      <div className="flex-1 flex items-center gap-4">
        <span className="text-sm shrink-0">{formatTime(currentTime)}</span>
        <Slider
          value={[currentTime]}
          onValueChange={handleSliderChange}
          max={maxTime}
          step={1}
          className="flex-1"
        />
        <span className="text-sm shrink-0">{formatTime(maxTime)}</span>
      </div>

      <div className="text-sm text-muted-foreground shrink-0">
        {Math.round((currentTime / maxTime) * 100)}%
      </div>
    </div>
  );
}