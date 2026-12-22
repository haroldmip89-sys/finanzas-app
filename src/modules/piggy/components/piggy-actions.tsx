import { Button } from "@/components/ui/button";

import { KIND_TEXTS, PIGGY_TEXTS } from "../constants/piggy";

type PiggyActionsProps = {
  onReserve: () => void;
  /** Only the virtual piggy bank can release: leave it out to show just "Reservar". */
  onRelease?: () => void;
  releaseDisabled?: boolean;
};

/** The centred "Reservar" (and "Liberar") buttons shared by both piggy bank cards. */
export function PiggyActions({ onReserve, onRelease, releaseDisabled = false }: PiggyActionsProps) {
  return (
    <div className="mt-1 flex flex-wrap justify-center gap-2">
      <Button type="button" onClick={onReserve} className="fx-shine">
        {PIGGY_TEXTS.reserve}
      </Button>
      {onRelease && (
        <Button type="button" variant="outline" onClick={onRelease} disabled={releaseDisabled}>
          {KIND_TEXTS.release}
        </Button>
      )}
    </div>
  );
}
