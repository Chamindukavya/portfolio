import { Archive, Mail, Signpost, Terminal } from 'lucide-react';
import { motion } from 'motion/react';
import { WORLD_OBJECTS } from '@/src/game/config/worldConfig';
import { GameModalShell } from '@/src/components/ui/GameModalShell';
import { ModalMotionBlock, ModalMotionGroup } from '@/src/components/ui/ModalMotion';
import type { LocationId, WorldObjectId } from '@/src/types/game';

interface WorldObjectModalProps {
  objectId: WorldObjectId | null;
  onClose: () => void;
  onJumpToLocation: (locationId: LocationId) => void;
}

export function WorldObjectModal({
  objectId,
  onClose,
  onJumpToLocation,
}: WorldObjectModalProps) {
  const obj = WORLD_OBJECTS.find((item) => item.id === objectId) || null;

  const renderIcon = () => {
    if (!obj) return null;
    switch (obj.kind) {
      case 'signboard':
        return <Signpost className="w-6 h-6 text-black" aria-hidden="true" />;
      case 'computer':
        return <Terminal className="w-6 h-6 text-black" aria-hidden="true" />;
      case 'mailbox':
        return <Mail className="w-6 h-6 text-black" aria-hidden="true" />;
      case 'chest':
        return <Archive className="w-6 h-6 text-black" aria-hidden="true" />;
    }
  };

  return (
    <GameModalShell
      isOpen={Boolean(obj)}
      onClose={onClose}
      title={obj?.title || ''}
      subtitle={obj?.subtitle}
      maxWidthClass="max-w-lg"
    >
      {obj && (
        <ModalMotionGroup className="space-y-5">
          {/* Cartoon Speech Bubble */}
          <ModalMotionBlock>
            <div className="relative border-2 border-black bg-white p-5 shadow-[4px_4px_0px_#000000]">
              <div className="flex items-start gap-4">
                <motion.div
                  initial={{ rotate: -8, scale: 0.85 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 18, delay: 0.08 }}
                  className="shrink-0 w-11 h-11 border-2 border-black bg-white flex items-center justify-center"
                >
                  {renderIcon()}
                </motion.div>
                <div className="space-y-2">
                  <p className="text-sm sm:text-base leading-relaxed text-black font-medium">
                    {obj.message}
                  </p>
                  {obj.detail && (
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.2, delay: 0.14 }}
                      className="font-mono-tabular text-xs text-black/75 border-t border-black/20 pt-2"
                    >
                      {obj.detail}
                    </motion.p>
                  )}
                </div>
              </div>
            </div>
          </ModalMotionBlock>

          <ModalMotionBlock>
            <div className="flex flex-wrap items-center justify-end gap-2">
              {obj.targetLocation && (
                <button
                  type="button"
                  onClick={() => onJumpToLocation(obj.targetLocation!)}
                  className="ink-btn bg-black text-white px-4 py-2 text-xs font-bold hover:bg-white hover:text-black cursor-pointer"
                >
                  Go to Destination
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="ink-btn bg-white text-black px-4 py-2 text-xs font-bold hover:bg-black hover:text-white cursor-pointer"
              >
                Continue Exploring
              </button>
            </div>
          </ModalMotionBlock>
        </ModalMotionGroup>
      )}
    </GameModalShell>
  );
}
