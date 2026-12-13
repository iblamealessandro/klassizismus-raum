import { Html } from '@react-three/drei';

interface InteractiveHintBadgeProps {
  position: [number, number, number];
  label: string;
  visible: boolean;
  highContrast: boolean;
  onClick: () => void;
}

export function InteractiveHintBadge({
  position,
  label,
  visible,
  highContrast,
  onClick,
}: InteractiveHintBadgeProps) {
  if (!visible) return null;

  return (
    <group position={position}>
      <Html center zIndexRange={[14, 0]}>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClick();
          }}
          className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[10px] font-semibold tracking-wide shadow-md backdrop-blur-sm transition-transform duration-150 hover:scale-105 cursor-pointer select-none ${
            highContrast
              ? 'border-black bg-white text-black hover:bg-amber-100'
              : 'border-[#D9BC7A]/80 bg-[#181B20]/82 text-[#F7F4EE] hover:bg-[#C4A05A] hover:text-[#181B20]'
          }`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#D9BC7A]" />
          <span>{label}</span>
        </button>
      </Html>
    </group>
  );
}
