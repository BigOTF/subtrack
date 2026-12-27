export function Landscape() {
  return (
    <svg
      aria-hidden
      className="absolute right-0 bottom-0 h-full w-full"
      viewBox="0 0 660 250"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="sky" x2="1" y2=".25">
          <stop stopColor="#dcf3e9" />
          <stop offset="1" stopColor="#b5e4dd" />
        </linearGradient>
        <filter id="grain">
          <feTurbulence
            baseFrequency=".6"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
      </defs>
      <path fill="url(#sky)" d="M0 0H660V250H0Z" />
      <circle cx="526" cy="94" r="49" fill="#fff6cc" />
      <path
        fill="#9ed6c5"
        d="M220 220L384 120 400 124 474 87 556 138 660 55V250H220"
      />
      <path
        fill="#6fbeae"
        d="M140 250L353 163 412 150 467 164 559 104 582 110 660 74V250"
      />
      <path fill="#39998b" d="M220 250Q375 121 546 184L660 134V250" />
      <path fill="#16766a" d="M302 250Q427 230 505 179T660 122V250" />
      <path fill="#094f47" d="M417 250Q506 202 564 195T660 151V250" />
      {Array.from({ length: 78 }, (_, i) => {
        const x = 440 + i * 3;
        const h = 10 + ((i * 31) % 43) * (i / 80);
        return (
          <path
            key={i}
            transform={`translate(${x} ${248 - i * 1.13 + Math.sin(i / 8) * 4}) scale(${h / 40})`}
            fill="#094f47"
            d="M0 -40L-6 -21H-4L-9 -11H-6L-11 4H11L6 -11H9L4 -21H6Z"
          />
        );
      })}
      <path
        stroke="#245952"
        strokeWidth="1.6"
        fill="none"
        d="M391 69q6 -1 9 4q3 -7 10 -8m12 -12q4 -1 7 3q2 -5 7 -6m6 28q4 0 6 3q2 -5 6 -5"
      />
      <path filter="url(#grain)" opacity=".14" d="M0 0H660V250H0Z" />
    </svg>
  );
}
