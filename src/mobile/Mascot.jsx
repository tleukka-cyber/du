// Радостный маскот для экрана успешной записи — простой SVG-персонаж в цветах платформы.
export default function Mascot({ size = 160 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" aria-hidden="true">
      {/* конфетти */}
      <g className="du-m-confetti">
        <rect x="18" y="30" width="8" height="8" rx="2" fill="#ffd43b" transform="rotate(20 22 34)" />
        <rect x="132" y="22" width="8" height="8" rx="2" fill="#40c057" transform="rotate(-15 136 26)" />
        <circle cx="140" cy="70" r="4" fill="#fa5252" />
        <circle cx="16" cy="80" r="4" fill="#006fff" />
        <rect x="30" y="8" width="6" height="12" rx="3" fill="#ff922b" transform="rotate(-30 33 14)" />
        <rect x="118" y="6" width="6" height="12" rx="3" fill="#7950f2" transform="rotate(25 121 12)" />
      </g>
      <ellipse cx="80" cy="148" rx="38" ry="6" fill="#dee2e6" />
      {/* руки вверх */}
      <path d="M44 92 C30 80 26 62 30 50" stroke="#006fff" strokeWidth="10" strokeLinecap="round" fill="none" />
      <path d="M116 92 C130 80 134 62 130 50" stroke="#006fff" strokeWidth="10" strokeLinecap="round" fill="none" />
      <circle cx="30" cy="46" r="8" fill="#338eff" />
      <circle cx="130" cy="46" r="8" fill="#338eff" />
      {/* ножки */}
      <rect x="60" y="126" width="12" height="20" rx="6" fill="#005ad1" />
      <rect x="88" y="126" width="12" height="20" rx="6" fill="#005ad1" />
      {/* тело */}
      <rect x="40" y="52" width="80" height="80" rx="36" fill="#006fff" />
      <rect x="52" y="60" width="56" height="20" rx="10" fill="#338eff" opacity=".5" />
      {/* глаза-дуги */}
      <path d="M60 88 q6 -8 12 0" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M88 88 q6 -8 12 0" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" />
      {/* щёки и улыбка */}
      <circle cx="56" cy="100" r="5" fill="#ff8fab" opacity=".8" />
      <circle cx="104" cy="100" r="5" fill="#ff8fab" opacity=".8" />
      <path d="M66 100 q14 16 28 0 z" fill="#fff" />
      {/* галочка-значок */}
      <circle cx="112" cy="120" r="13" fill="#40c057" stroke="#fff" strokeWidth="3" />
      <path d="M106 120 l4 4 l8 -8" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}
