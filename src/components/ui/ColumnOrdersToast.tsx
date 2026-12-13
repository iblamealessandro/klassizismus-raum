import { ArrowRight, Columns3, X } from 'lucide-react';

interface ColumnOrdersToastProps {
  highContrast: boolean;
  onClose: () => void;
  onJumpToBrandenburg: () => void;
}

const COLUMN_ORDERS = [
  {
    id: 'doric',
    title: '1. Dorische Ordnung (links)',
    detail:
      'Kräftiger, kannelierter Schaft direkt ohne Fußbasis, gekrönt von einem schlichten Polsterkapitell (Echinus) und quadratischer Deckplatte. Vorbild für das Brandenburger Tor.',
  },
  {
    id: 'ionic',
    title: '2. Ionische Ordnung (Mitte)',
    detail:
      'Schlankerer Schaft auf profilierter Basis. Erkennbar an den seitlich eingerollten Schneckenvoluten am Kapitell, die Leichtigkeit und ausgewogene Harmonie ausdrücken.',
  },
  {
    id: 'corinthian',
    title: '3. Korinthische Ordnung (rechts)',
    detail:
      'Schlankste und festlichste Ordnung auf profilierter Basis. Das kelchförmige Kapitell ist mit fein geschwungenen Akanthusblättern geschmückt, wie an der Vorhalle des Pantheons.',
  },
] as const;

export function ColumnOrdersToast({
  highContrast,
  onClose,
  onJumpToBrandenburg,
}: ColumnOrdersToastProps) {
  return (
    <div
      role="region"
      aria-label="Die drei antiken Säulenordnungen"
      className={`fixed left-3 bottom-24 z-40 w-[calc(100vw-1.5rem)] sm:w-[420px] max-h-[calc(100vh-11rem)] overflow-y-auto museum-scroll rounded-2xl border p-4 shadow-2xl backdrop-blur-md select-text ${
        highContrast
          ? 'border-black bg-white text-black'
          : 'border-[#B8965A]/55 bg-[#F7F4EE]/96 text-[#181B20]'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#B8965A]/45 bg-[#EDE7DC]">
            <Columns3 className="h-4 w-4 text-[#8A6D38]" />
          </span>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#8A6D38]">
              Wand 1: Architekturvergleich
            </div>
            <h3 className="font-serif-museum text-lg font-semibold leading-tight">
              Die drei antiken Säulenordnungen
            </h3>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Säulen-Erklärung schließen"
          className="rounded-lg p-1 hover:bg-black/10 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-[#4A5D6A]">
        Vergleiche von links nach rechts Schaft, Basis und Kapitell der drei klassischen Ordnungen, die im Klassizismus wieder als strenger Maßstab galten:
      </p>

      <div className="mt-2.5 space-y-2">
        {COLUMN_ORDERS.map((order) => (
          <div
            key={order.id}
            className={`rounded-xl border p-2.5 ${
              highContrast
                ? 'border-black bg-amber-50'
                : 'border-[#B8965A]/30 bg-white/75'
            }`}
          >
            <div className="text-xs font-bold text-[#181B20]">{order.title}</div>
            <p className="mt-0.5 text-xs leading-relaxed text-[#4A5D6A]">
              {order.detail}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-end pt-2 border-t border-[#B8965A]/25">
        <button
          type="button"
          onClick={onJumpToBrandenburg}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#181B20] px-3 py-1.5 text-xs font-semibold text-[#F7F4EE] hover:bg-[#2E343E] cursor-pointer"
        >
          <span>Station 2: Brandenburger Tor öffnen</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
