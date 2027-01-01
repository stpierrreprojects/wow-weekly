export function FoldInIllustration() {
  return (
    <svg
      viewBox="0 0 600 440"
      className="mx-auto mt-4 h-auto w-full max-w-[760px] border-[3px] border-[#181512]"
      role="img"
      aria-labelledby="fold-in-illustration-title"
      data-testid="fold-in-illustration"
    >
      <title id="fold-in-illustration-title">
        A lighthouse without its lantern room, a cold-stunned turtle, and a kayaker stuck in pluff mud stare at a sign reading "NC 12 CLOSED AGAIN."
      </title>
      <defs>
        <clipPath id="fold-in-lighthouse-body">
          <path d="M62 92 L126 92 L146 278 L40 278 Z" />
        </clipPath>
      </defs>
      <rect width="600" height="440" fill="#b9dce0" />
      <circle cx="548" cy="52" r="28" fill="#e6a817" stroke="#181512" strokeWidth="3" />
      <path d="M176 48h65a18 18 0 0 0-32-12 23 23 0 0 0-33 12Zm172 12h80a16 16 0 0 0-29-12 24 24 0 0 0-39 0 14 14 0 0 0-12 12Z" fill="#fcf8ee" stroke="#181512" strokeWidth="2.5" />
      <path d="M0 245 Q150 226 300 247 T600 240 V440 H0Z" fill="#e8ddc2" stroke="#181512" strokeWidth="3" />

      {/* Topless Cape Hatteras-style lighthouse */}
      <g stroke="#181512" strokeWidth="3.5" strokeLinejoin="round">
        <path d="M62 92 L126 92 L146 278 L40 278 Z" fill="#fcf8ee" />
        <g clipPath="url(#fold-in-lighthouse-body)" fill="#181512" stroke="none">
          <path d="M20 72 L170 122 L170 151 L20 101Z M20 174 L170 224 L170 253 L20 203Z M20 270 L170 320 L170 340 L20 290Z" />
        </g>
        <path d="M51 86 H137 V99 H51Z" fill="#c92a2a" />
        <ellipse cx="94" cy="85" rx="34" ry="8" fill="#181512" />
        <path d="M84 86V45m20 41V45M84 51h20M84 63h20M84 75h20" fill="none" />
        <path d="M122 40l-9 9 8 5-9 10M136 31l-4 10" fill="none" stroke="#c92a2a" />
        <rect x="32" y="272" width="122" height="13" fill="#181512" />
        <path d="M80 272v-40q14-19 28 0v40" fill="#c92a2a" />
        <circle cx="83" cy="166" r="15" fill="#fcf8ee" />
        <circle cx="115" cy="166" r="15" fill="#fcf8ee" />
        <circle cx="89" cy="172" r="5.5" fill="#181512" stroke="none" />
        <circle cx="121" cy="172" r="5.5" fill="#181512" stroke="none" />
        <path d="M88 204q13-10 26-3" fill="none" />
      </g>

      {/* Cold-stunned turtle */}
      <g stroke="#181512" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round">
        <path d="M232 242q-30 10-27 34 25 7 48-18m109-16q28 9 30 34-28 8-51-18" fill="#85c5c6" />
        <path d="M325 217q33-36 57-10 12 25-28 55Z" fill="#8cc8cc" />
        <path d="M216 246c0-86 157-91 164-1l-14 27H231Z" fill="#4f8d86" />
        <path d="M247 245l10-39 40-17 39 18 12 39-29 22h-43Z M257 206l-24-13m64-4-2-19m41 23 23-15m-11 51 23 5m-52 17-3 8m-40-30-21 14" fill="none" />
        <path d="M216 247q83 19 164-2l-7 17q-75 20-149-1Z" fill="#d9ecec" />
        <circle cx="351" cy="207" r="11" fill="#fcf8ee" />
        <circle cx="376" cy="209" r="11" fill="#fcf8ee" />
        <circle cx="350" cy="212" r="4.5" fill="#181512" stroke="none" />
        <circle cx="374" cy="214" r="4.5" fill="#181512" stroke="none" />
        <path d="M344 234l7-4 7 4 7-4 7 4" fill="none" />
      </g>
      <g fill="none" stroke="#0b7285" strokeWidth="3.5" strokeLinecap="round">
        <path d="M201 211l-10 8 9 7-10 8m224-29 10-8-8-8 10-8" />
        <path d="M290 126v34m-15-25 30 17m0-17-30 17M209 159v22m-10-16 20 11m0-11-20 11M365 143v24m-11-18 22 12m0-12-22 12" />
      </g>
      <text x="301" y="111" textAnchor="middle" fontFamily="Archivo Black, sans-serif" fontSize="22" fill="#0b7285">BRRR!</text>

      {/* Kayaker stuck in pluff mud */}
      <g stroke="#181512" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round">
        <path d="M423 218 L574 126" fill="none" strokeWidth="7" />
        <ellipse cx="566" cy="130" rx="23" ry="10" transform="rotate(-31 566 130)" fill="#e6a817" />
        <ellipse cx="427" cy="216" rx="21" ry="9" transform="rotate(-31 427 216)" fill="#e6a817" />
        <path d="M475 181q22-15 43 0l16 61h-73Z" fill="#c92a2a" />
        <path d="M477 190l-29 22 20-1m51-21 27-19" fill="none" strokeWidth="8" />
        <circle cx="496" cy="153" r="27" fill="#f4d7a8" />
        <path d="M468 146q4-30 28-28 27 0 28 28Zm-9 1h74" fill="#e6a817" />
        <circle cx="483" cy="155" r="9" fill="#fcf8ee" />
        <circle cx="502" cy="155" r="9" fill="#fcf8ee" />
        <circle cx="479" cy="160" r="3.8" fill="#181512" stroke="none" />
        <circle cx="498" cy="160" r="3.8" fill="#181512" stroke="none" />
        <ellipse cx="493" cy="172" rx="5" ry="4" fill="#181512" />
        <path d="M398 225q101 34 190-7-17 65-91 72-65 1-99-65Z" fill="#e6a817" />
        <path d="M405 276q22-20 48-8 30-17 58-4 34-14 77 3 18 10 8 24-92 20-191-15Z" fill="#765638" />
        <path d="M423 294h43m50-3h47M452 273q12-9 22-2" fill="none" stroke="#3e2b1e" />
      </g>
      <g fill="none" stroke="#4e6b3b" strokeWidth="4" strokeLinecap="round">
        <path d="M579 284q-4-31 9-49m-6 49 14-27m-14 27-17-30M18 281q-3-29 7-44m-5 44 15-27" />
      </g>

      {/* Sign that all three are staring at */}
      <g transform="rotate(-2 300 365)">
        <rect x="288" y="385" width="24" height="55" fill="#765638" stroke="#181512" strokeWidth="3.5" />
        <rect x="145" y="309" width="316" height="112" rx="5" fill="#181512" />
        <rect x="137" y="301" width="316" height="112" rx="5" fill="#fcf8ee" stroke="#181512" strokeWidth="4" />
        <rect x="145" y="309" width="300" height="96" rx="3" fill="none" stroke="#c92a2a" strokeWidth="3" />
        <text x="295" y="350" textAnchor="middle" fontFamily="Archivo Black, sans-serif" fontSize="36" fill="#181512">NC 12 CLOSED</text>
        <text x="295" y="391" textAnchor="middle" fontFamily="Archivo Black, sans-serif" fontSize="36" fill="#c92a2a">AGAIN.</text>
      </g>
    </svg>
  );
}
