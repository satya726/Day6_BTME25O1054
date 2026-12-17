import { Check, Headphones, Speaker } from "lucide-react";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

import { IconButton } from "./icon-button";
import { usePlayer } from "./player-context";

/** Lets the listener send the sound to another speaker or pair of headphones. */
export function DevicePicker() {
  const {
    devices,
    deviceId,
    canChooseDevice,
    deviceNamesHidden,
    deviceError,
    chooseDevice,
    revealDeviceNames,
    refreshDevices,
  } = usePlayer();
  const options = [{ id: "default", label: "System default" }, ...devices];

  return (
    <Popover onOpenChange={(open) => open && refreshDevices()}>
      <PopoverTrigger asChild>
        <IconButton label="Audio device" size="sm" active={deviceId !== "default"}>
          <Headphones className="size-4" />
        </IconButton>
      </PopoverTrigger>
      <PopoverContent align="end" side="top" className="w-72 rounded-3xl border-border p-3">
        <p className="px-2 pb-2 font-display text-sm font-semibold">Play sound on</p>
        <ul className="space-y-1">
          {options.map((device) => {
            const selected = device.id === deviceId;
            return (
              <li key={device.id}>
                <button
                  type="button"
                  disabled={!canChooseDevice && device.id !== "default"}
                  onClick={() => chooseDevice(device.id)}
                  aria-pressed={selected}
                  className={cn(
                    "grid w-full cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-full px-3 py-2 text-left text-sm transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
                    selected ? "bg-primary/15 text-primary" : "hover:bg-accent",
                  )}
                >
                  <Speaker className="size-4 shrink-0" />
                  <span className="truncate">{device.label}</span>
                  {selected && <Check className="size-4 shrink-0" />}
                </button>
              </li>
            );
          })}
        </ul>
        {!canChooseDevice ? (
          <p className="px-2 pt-3 text-xs text-muted-foreground">
            This browser always plays on the system default. Change the device in your computer's
            sound settings.
          </p>
        ) : (
          deviceNamesHidden && (
            <div className="px-2 pt-3">
              <p className="text-xs text-muted-foreground">
                Don't see your speakers or headphones? Your browser needs permission before it
                lists them.
              </p>
              <button
                type="button"
                onClick={revealDeviceNames}
                className="mt-2 inline-flex h-9 cursor-pointer items-center rounded-full bg-secondary px-4 text-xs font-semibold text-secondary-foreground transition-colors hover:bg-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              >
                Show all devices
              </button>
            </div>
          )
        )}
        {deviceError && (
          <p role="alert" className="px-2 pt-3 text-xs text-destructive">
            {deviceError}
          </p>
        )}
      </PopoverContent>
    </Popover>
  );
}
