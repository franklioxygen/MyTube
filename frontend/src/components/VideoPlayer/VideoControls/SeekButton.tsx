import { IconButton, Tooltip } from "@mui/material";
import type { ElementType } from "react";
import { useLanguage } from "../../../contexts/LanguageContext";
import { formatSeekDuration } from "../../../utils/playerSeekIntervals";
import {
  SeekBackward1,
  SeekBackward2,
  SeekBackward3,
  SeekForward1,
  SeekForward2,
  SeekForward3,
} from "./SeekIcons";

export type SeekDirection = "backward" | "forward";
export type SeekTier = "short" | "medium" | "long";

interface SeekButtonProps {
  direction: SeekDirection;
  tier: SeekTier;
  seconds: number;
  onSeek: (deltaSeconds: number) => void;
  disableTooltip: boolean;
  /** For sources that cannot be repositioned, so the control is not inert. */
  disabled?: boolean;
}

/** One chevron per tier, as in the iOS app. */
const SEEK_ICONS: Record<SeekTier, Record<SeekDirection, ElementType>> = {
  short: {
    backward: SeekBackward1,
    forward: SeekForward1,
  },
  medium: {
    backward: SeekBackward2,
    forward: SeekForward2,
  },
  long: {
    backward: SeekBackward3,
    forward: SeekForward3,
  },
};

export default function SeekButton({
  direction,
  tier,
  seconds,
  onSeek,
  disableTooltip,
  disabled = false,
}: SeekButtonProps) {
  const { t } = useLanguage();
  const Icon = SEEK_ICONS[tier][direction];
  const duration = formatSeekDuration(seconds, t);
  const accessibleLabel = t(
    direction === "backward" ? "seekBackwardBy" : "seekForwardBy",
    { duration }
  );
  const deltaSeconds = direction === "backward" ? -seconds : seconds;

  return (
    <Tooltip
      title={accessibleLabel}
      disableHoverListener={disableTooltip || disabled}
    >
      <IconButton
        onClick={() => onSeek(deltaSeconds)}
        aria-label={accessibleLabel}
        disabled={disabled}
        size="small"
        sx={{
          width: 44,
          height: 44,
          p: 1,
        }}
      >
        <Icon aria-hidden="true" />
      </IconButton>
    </Tooltip>
  );
}
