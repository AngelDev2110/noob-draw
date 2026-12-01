import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { useSoundSettings } from "@/context/SoundSettingsContext";
import { cn } from "@/lib/utils";

function SwitchToggle({
  checked,
  onToggle,
  label,
}: {
  checked: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={cn(
        "relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/30",
        checked ? "border-primary bg-primary" : "border-input bg-muted",
      )}
    >
      <span
        className={cn(
          "pointer-events-none block size-3.5 rounded-full shadow-xs transition-transform",
          checked
            ? "translate-x-4 bg-primary-foreground"
            : "translate-x-0.5 bg-foreground/70",
        )}
      />
    </button>
  );
}

export function SoundSettingsButton() {
  const settings = useSoundSettings();
  if (!settings) return null;
  const {
    soundEnabled,
    musicEnabled,
    musicVolume,
    toggleSound,
    toggleMusic,
    setMusicVolume,
  } = settings;

  const isMuted = !soundEnabled && !musicEnabled;
  const volumePercent = Math.round(musicVolume * 100);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          className="border-border text-muted-foreground hover:text-foreground"
          aria-label="Audio settings"
        >
          {isMuted ? (
            <VolumeX className="size-4" />
          ) : (
            <Volume2 className="size-4" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Audio
          </p>
          <span className="font-mono text-[0.6875rem] text-muted-foreground tabular-nums">
            {isMuted ? "Muted" : "Active"}
          </span>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-foreground">Sound effects</span>
            <SwitchToggle
              checked={soundEnabled}
              onToggle={toggleSound}
              label={
                soundEnabled ? "Disable sound effects" : "Enable sound effects"
              }
            />
          </div>

          <Separator />

          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-foreground">Background music</span>
              <SwitchToggle
                checked={musicEnabled}
                onToggle={toggleMusic}
                label={
                  musicEnabled
                    ? "Disable background music"
                    : "Enable background music"
                }
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Music volume</span>
                <span className="font-mono tabular-nums">{volumePercent}%</span>
              </div>
              <Slider
                min={0}
                max={1}
                step={0.05}
                value={[musicVolume]}
                disabled={!musicEnabled}
                onValueChange={([v]) => setMusicVolume(v)}
                aria-label="Music volume"
              />
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
