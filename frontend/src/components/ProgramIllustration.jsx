import React from 'react';

const ProgramIllustration = ({ kind }) => {
  switch (kind) {
    case 'arduino':
      return (
        <svg viewBox="0 0 240 120" className="prog-svg" aria-hidden="true">
          <rect x="44" y="28" width="90" height="58" rx="6" fill="#0d6e7a" />
          <rect x="40" y="38" width="12" height="16" rx="2" fill="#94a3b8" />
          <rect x="40" y="62" width="14" height="12" rx="2" fill="#1e293b" />
          <rect x="74" y="46" width="28" height="20" rx="2" fill="#0f172a" />
          <circle cx="62" cy="40" r="3" fill="#38bdf8" />
          <circle cx="72" cy="40" r="3" fill="#38bdf8" />
          <circle cx="82" cy="40" r="3" fill="#38bdf8" />
          <circle cx="92" cy="40" r="3" fill="#38bdf8" />
          <path d="M134 45 H158 V36 H172" stroke="#0096B9" strokeWidth="3" fill="none" />
          <circle cx="178" cy="36" r="8" fill="#fbbf24" />
          <path d="M134 68 H168" stroke="#f97316" strokeWidth="3" fill="none" />
          <rect x="168" y="58" width="26" height="20" rx="4" fill="#1e293b" />
          <circle cx="181" cy="68" r="5" fill="#38bdf8" />
        </svg>
      );
    case 'iot':
      return (
        <svg viewBox="0 0 240 120" className="prog-svg" aria-hidden="true">
          <path d="M96 42 A32 32 0 0 1 144 42" stroke="#0ea5e9" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M104 52 A20 20 0 0 1 136 52" stroke="#0ea5e9" strokeWidth="4" fill="none" strokeLinecap="round" />
          <circle cx="120" cy="60" r="5" fill="#f97316" />
          <rect x="48" y="62" width="38" height="36" rx="6" fill="#0f172a" />
          <path d="M56 80 L67 70 L78 80 V90 H56 Z" fill="#38bdf8" />
          <rect x="106" y="64" width="28" height="36" rx="5" fill="#0f172a" />
          <circle cx="120" cy="82" r="6" fill="#e2e8f0" />
          <rect x="156" y="58" width="32" height="42" rx="6" fill="#0f172a" />
          <rect x="161" y="64" width="22" height="30" rx="2" fill="#f8fafc" />
          <path d="M86 82 H106 M134 82 H156" stroke="#38bdf8" strokeWidth="3" strokeDasharray="4 3" />
        </svg>
      );
    case 'gamedev':
      return (
        <svg viewBox="0 0 240 120" className="prog-svg" aria-hidden="true">
          <rect x="64" y="16" width="112" height="68" rx="8" fill="#0f172a" />
          <rect x="70" y="22" width="100" height="56" rx="4" fill="#1e3a5f" />
          <rect x="70" y="62" width="100" height="16" fill="#334155" />
          <rect x="86" y="44" width="14" height="18" fill="#ea580c" />
          <rect x="114" y="34" width="16" height="28" fill="#d97706" />
          <circle cx="150" cy="34" r="7" fill="#fbbf24" />
          <rect x="88" y="88" width="64" height="20" rx="10" fill="#38bdf8" />
          <circle cx="102" cy="98" r="5" fill="#ffffff" />
          <circle cx="136" cy="95" r="2.5" fill="#ffffff" />
          <circle cx="142" cy="100" r="2.5" fill="#ffffff" />
        </svg>
      );
    case 'scratch':
      return (
        <svg viewBox="0 0 240 120" className="prog-svg" aria-hidden="true">
          <rect x="44" y="18" width="104" height="19" rx="5" fill="#fbbf24" />
          <text x="54" y="31" fontSize="9" fontWeight="700" fill="#1e293b">when clicked</text>
          <rect x="44" y="40" width="96" height="19" rx="5" fill="#0ea5e9" />
          <text x="54" y="53" fontSize="9" fontWeight="700" fill="#ffffff">move 10 steps</text>
          <rect x="44" y="62" width="84" height="19" rx="5" fill="#8b5cf6" />
          <text x="54" y="75" fontSize="9" fontWeight="700" fill="#ffffff">turn 15°</text>
          <rect x="44" y="84" width="90" height="19" rx="5" fill="#f97316" />
          <text x="54" y="97" fontSize="9" fontWeight="700" fill="#ffffff">repeat 10</text>
          <circle cx="176" cy="58" r="20" fill="#fbbf24" />
          <polygon points="160,44 166,34 172,42" fill="#f97316" />
          <polygon points="192,44 186,34 180,42" fill="#f97316" />
          <circle cx="169" cy="55" r="2.5" fill="#0f172a" />
          <circle cx="183" cy="55" r="2.5" fill="#0f172a" />
          <path d="M170 64 Q176 70 182 64" stroke="#0f172a" strokeWidth="2" fill="none" />
        </svg>
      );
    case 'aiml':
      return (
        <svg viewBox="0 0 240 120" className="prog-svg" aria-hidden="true">
          {[32, 60, 88].map((y1) =>
            [28, 50, 72, 94].map((y2) => (
              <line key={`l1-${y1}-${y2}`} x1="68" y1={y1} x2="120" y2={y2} stroke="#94a3b8" strokeWidth="1.5" />
            ))
          )}
          {[28, 50, 72, 94].map((y2) => (
            <line key={`l2-${y2}`} x1="120" y1={y2} x2="174" y2="60" stroke="#94a3b8" strokeWidth="1.5" />
          ))}
          {[32, 60, 88].map((y) => (
            <circle key={`c1-${y}`} cx="68" cy={y} r="6.5" fill="#0f172a" />
          ))}
          {[28, 50, 72, 94].map((y) => (
            <circle key={`c2-${y}`} cx="120" cy={y} r="6.5" fill="#38bdf8" />
          ))}
          <circle cx="174" cy="60" r="11" fill="#fbbf24" />
          <text x="169" y="63" fontSize="9" fontWeight="800" fill="#0f172a">AI</text>
        </svg>
      );
    case 'space':
      return (
        <svg viewBox="0 0 240 120" className="prog-svg" aria-hidden="true">
          <rect x="34" y="14" width="172" height="92" rx="8" fill="#0b1120" />
          <circle cx="62" cy="36" r="1.8" fill="#ffffff" />
          <circle cx="96" cy="28" r="1.5" fill="#ffffff" />
          <circle cx="144" cy="26" r="1.8" fill="#ffffff" />
          <circle cx="186" cy="84" r="1.5" fill="#ffffff" />
          <circle cx="164" cy="48" r="13" fill="#f97316" />
          <ellipse cx="164" cy="48" rx="24" ry="6" fill="none" stroke="#fbbf24" strokeWidth="3" transform="rotate(-18 164 48)" />
          <circle cx="66" cy="86" r="18" fill="#334155" />
          <g transform="translate(108, 60) rotate(-32)">
            <ellipse cx="0" cy="0" rx="10" ry="22" fill="#f8fafc" />
            <path d="M-10 8 L-16 20 L-6 16 Z" fill="#0ea5e9" />
            <path d="M10 8 L16 20 L6 16 Z" fill="#0ea5e9" />
            <circle cx="0" cy="-6" r="4" fill="#38bdf8" />
            <polygon points="-5,22 0,34 5,22" fill="#fb923c" />
          </g>
        </svg>
      );
    case 'arduino-adv':
      return (
        <svg viewBox="0 0 240 120" className="prog-svg" aria-hidden="true">
          <rect x="44" y="34" width="88" height="56" rx="6" fill="#0d6e7a" />
          <rect x="40" y="44" width="12" height="16" rx="2" fill="#94a3b8" />
          <rect x="74" y="50" width="28" height="20" rx="2" fill="#0f172a" />
          <rect x="114" y="14" width="54" height="24" rx="4" fill="#0f172a" />
          <path d="M122 26 L130 20 L138 30 L146 20 L154 28 L160 24" stroke="#38bdf8" strokeWidth="2.5" fill="none" />
          <path d="M132 52 H164" stroke="#0096B9" strokeWidth="3" />
          <circle cx="172" cy="52" r="8" fill="#fbbf24" />
          <path d="M132 74 H164" stroke="#f97316" strokeWidth="3" />
          <rect x="164" y="64" width="24" height="18" rx="4" fill="#1e293b" />
          <circle cx="176" cy="73" r="4.5" fill="#38bdf8" />
        </svg>
      );
    case 'iot-adv':
      return (
        <svg viewBox="0 0 240 120" className="prog-svg" aria-hidden="true">
          <path d="M148 36 A16 16 0 0 1 180 36 A12 12 0 0 1 186 58 H142 A12 12 0 0 1 148 36 Z" fill="#ffffff" stroke="#0ea5e9" strokeWidth="2.5" />
          <rect x="52" y="18" width="44" height="26" rx="4" fill="#0f172a" />
          <rect x="60" y="28" width="6" height="10" fill="#38bdf8" />
          <rect x="70" y="24" width="6" height="14" fill="#fbbf24" />
          <rect x="80" y="26" width="6" height="12" fill="#f97316" />
          <path d="M98 46 A28 28 0 0 1 142 46" stroke="#0ea5e9" strokeWidth="3.5" fill="none" />
          <rect x="48" y="66" width="38" height="34" rx="5" fill="#0f172a" />
          <path d="M56 83 L67 74 L78 83 V92 H56 Z" fill="#38bdf8" />
          <rect x="106" y="66" width="28" height="34" rx="5" fill="#0f172a" />
          <circle cx="120" cy="83" r="5" fill="#e2e8f0" />
          <rect x="156" y="62" width="30" height="40" rx="5" fill="#0f172a" />
          <rect x="161" y="67" width="20" height="28" rx="2" fill="#f8fafc" />
        </svg>
      );
    case 'autonomous':
      return (
        <svg viewBox="0 0 240 120" className="prog-svg" aria-hidden="true">
          <rect x="44" y="18" width="152" height="84" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          <path d="M68 62 H96 V38 H134 V76 H172" stroke="#0ea5e9" strokeWidth="3" strokeDasharray="5 4" fill="none" />
          <rect x="108" y="22" width="14" height="14" fill="#94a3b8" />
          <rect x="148" y="48" width="14" height="14" fill="#94a3b8" />
          <rect x="108" y="74" width="14" height="14" fill="#94a3b8" />
          <path d="M84 62 L100 52 V72 Z" fill="#fbbf24" opacity="0.7" />
          <rect x="72" y="52" width="18" height="20" rx="4" fill="#0f172a" />
          <circle cx="174" cy="76" r="7" fill="#f97316" />
          <path d="M170 76 L173 79 L178 73" stroke="#ffffff" strokeWidth="2" fill="none" />
        </svg>
      );
    case 'roborace':
      return (
        <svg viewBox="0 0 240 120" className="prog-svg" aria-hidden="true">
          <path d="M36 92 C70 92 78 38 118 48 C150 56 156 88 202 82" stroke="#0f172a" strokeWidth="22" strokeLinecap="round" fill="none" />
          <path d="M36 92 C70 92 78 38 118 48 C150 56 156 88 202 82" stroke="#e2e8f0" strokeWidth="2" strokeDasharray="7 6" fill="none" />
          <rect x="108" y="42" width="26" height="16" rx="4" fill="#f97316" />
          <circle cx="114" cy="60" r="4" fill="#fbbf24" />
          <circle cx="128" cy="60" r="4" fill="#fbbf24" />
          <rect x="76" y="22" width="22" height="16" rx="2" fill="#38bdf8" />
          <path d="M87 38 V50" stroke="#475569" strokeWidth="2.5" />
        </svg>
      );
    case 'robosoccer':
      return (
        <svg viewBox="0 0 240 120" className="prog-svg" aria-hidden="true">
          <rect x="44" y="18" width="152" height="84" rx="8" fill="#15803d" stroke="#0f172a" strokeWidth="3" />
          <line x1="120" y1="20" x2="120" y2="100" stroke="#ffffff" strokeWidth="2" />
          <circle cx="120" cy="60" r="14" stroke="#ffffff" strokeWidth="2" fill="none" />
          <rect x="76" y="48" width="20" height="24" rx="4" fill="#0ea5e9" />
          <circle cx="86" cy="60" r="4" fill="#ffffff" />
          <rect x="144" y="48" width="20" height="24" rx="4" fill="#ea580c" />
          <circle cx="154" cy="60" r="4" fill="#ffffff" />
          <circle cx="120" cy="70" r="6" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
        </svg>
      );
    case 'linefollower':
      return (
        <svg viewBox="0 0 240 120" className="prog-svg" aria-hidden="true">
          <rect x="44" y="18" width="152" height="84" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          <path d="M58 88 V32 H96 V76 H120 V44 H158 V86 H182" stroke="#0f172a" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="110" y="48" width="22" height="22" rx="4" fill="#0ea5e9" />
          <circle cx="121" cy="59" r="4" fill="#ffffff" />
          <circle cx="182" cy="86" r="6" fill="#f97316" />
        </svg>
      );
    case 'robowars':
      return (
        <svg viewBox="0 0 240 120" className="prog-svg" aria-hidden="true">
          <rect x="44" y="18" width="152" height="84" rx="8" fill="#334155" stroke="#0f172a" strokeWidth="4" />
          <polygon points="74,76 112,76 106,56 78,56" fill="#f97316" />
          <circle cx="82" cy="78" r="5" fill="#0f172a" />
          <circle cx="102" cy="78" r="5" fill="#0f172a" />
          <polygon points="168,76 130,76 136,56 164,56" fill="#0ea5e9" />
          <circle cx="140" cy="78" r="5" fill="#0f172a" />
          <circle cx="160" cy="78" r="5" fill="#0f172a" />
          <polygon points="120,38 124,48 134,48 126,54 128,64 120,58 112,64 114,54 106,48 116,48" fill="#fbbf24" />
        </svg>
      );
    case 'drone':
      return (
        <svg viewBox="0 0 240 120" className="prog-svg" aria-hidden="true">
          <line x1="78" y1="36" x2="162" y2="84" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
          <line x1="162" y1="36" x2="78" y2="84" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
          <circle cx="120" cy="60" r="14" fill="#0f172a" />
          <circle cx="120" cy="60" r="5" fill="#38bdf8" />
          <circle cx="78" cy="36" r="14" stroke="#0ea5e9" strokeWidth="3" fill="rgba(14,165,233,0.15)" />
          <circle cx="162" cy="36" r="14" stroke="#0ea5e9" strokeWidth="3" fill="rgba(14,165,233,0.15)" />
          <circle cx="78" cy="84" r="14" stroke="#0ea5e9" strokeWidth="3" fill="rgba(14,165,233,0.15)" />
          <circle cx="162" cy="84" r="14" stroke="#0ea5e9" strokeWidth="3" fill="rgba(14,165,233,0.15)" />
          <polygon points="168,18 171,24 177,24 172,28 174,34 168,30 162,34 164,28 159,24 165,24" fill="#fbbf24" />
        </svg>
      );
    case 'customised':
    default:
      return (
        <svg viewBox="0 0 240 120" className="prog-svg" aria-hidden="true">
          <circle cx="104" cy="60" r="22" fill="#0ea5e9" />
          <circle cx="104" cy="60" r="9" fill="#eef6fa" />
          <circle cx="144" cy="40" r="15" fill="#0f172a" />
          <circle cx="144" cy="40" r="6" fill="#eef6fa" />
          <path d="M62 86 L92 64" stroke="#fbbf24" strokeWidth="6" strokeLinecap="round" />
          <rect x="148" y="64" width="28" height="34" rx="4" fill="#ffffff" stroke="#0f172a" strokeWidth="2.5" />
          <line x1="155" y1="76" x2="169" y2="76" stroke="#0ea5e9" strokeWidth="2.5" />
          <line x1="155" y1="84" x2="169" y2="84" stroke="#0ea5e9" strokeWidth="2.5" />
        </svg>
      );
  }
};

export default ProgramIllustration;
