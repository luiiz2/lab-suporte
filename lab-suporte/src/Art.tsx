export default function Art() {
  return (
    <svg className="art" aria-hidden="true" viewBox="0 0 420 236" fill="none">
      <defs>
        <linearGradient id="screen" x1="0" x2="1" y2="1">
          <stop stopColor="#477fff" />
          <stop offset="1" stopColor="#163dc8" />
        </linearGradient>
        <linearGradient id="case" x1=".2" y1="0" x2=".9" y2="1">
          <stop stopColor="#e5f1ff" />
          <stop offset="1" stopColor="#92b6fc" />
        </linearGradient>
        <linearGradient id="edge">
          <stop stopColor="#bed5ff" />
          <stop offset=".6" stopColor="#7498ef" />
          <stop offset="1" stopColor="#3e60cd" />
        </linearGradient>
        <pattern id="dots" width="15" height="15" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.1" fill="#86a9e8" opacity=".42" />
        </pattern>
        <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M0 24V0H24" stroke="#a9cbff" opacity=".3" />
        </pattern>
        <filter id="shadow" x="-60%" y="-60%" width="220%" height="220%">
          <feDropShadow dx="0" dy="7" stdDeviation="7" floodColor="#2855cb" floodOpacity=".19" />
        </filter>
      </defs>
      <rect x="17" y="13" width="390" height="201" fill="url(#dots)" />
      <g stroke="#9db8f6" strokeWidth="1.4" strokeDasharray="4 5">
        <path d="M35 123H96L135 88M277 38H359V133M290 189H389V145" />
        <circle cx="205" cy="120" r="110" />
      </g>
      <g fill="#6296fa">
        <circle cx="35" cy="123" r="4" />
        <circle cx="389" cy="145" r="4" />
        <path d="M97 16h3v14h-3zM91.5 21.5h14v3h-14zM324 89h3v14h-3zM318.5 94.5h14v3h-14z" />
      </g>
      <g filter="url(#shadow)">
        <g transform="matrix(1 -.13 .19 1 105 49)">
          <rect x="4" y="-2" width="192" height="128" rx="11" fill="#17389f" />
          <rect width="192" height="128" rx="11" fill="#112965" />
          <rect x="7" y="8" width="178" height="112" rx="6" fill="url(#screen)" />
          <rect x="7" y="8" width="178" height="112" rx="6" fill="url(#grid)" />
          <circle cx="96" cy="4" r="1.5" fill="#7396f4" />
          <g fill="#b1d5ff">
            <circle cx="18" cy="18" r="2" />
            <circle cx="25" cy="18" r="2" />
            <circle cx="32" cy="18" r="2" />
          </g>
          <path
            d="M25 70H53L64 56L76 78L94 34L109 92L121 60L132 70H163"
            stroke="#f9fcff"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="5"
          />
        </g>
        <path d="M61 198L326 148V156L267 211Q264 214 254 215L76 211Q61 210 61 198" fill="url(#edge)" />
        <path
          d="M64 196L129 174L326 148L266 202Q262 206 253 206L70 203Q55 202 64 196"
          fill="url(#case)"
        />
        <g fill="#537ad9">
          {Array.from({ length: 4 }, (_, j) => (
            <g
              key={j}
              transform={'translate(' + (139 - j * 9) + ' ' + (175 + j * 5.6) + ') skewX(-48) skewY(-6)'}
            >
              {Array.from({ length: 12 }, (_, i) => (
                <rect key={i} x={i * 11.7} width="10" height="3.9" rx="1" />
              ))}
            </g>
          ))}
        </g>
        <path d="M137 196L184 194L172 201L123 201Z" fill="#779bea" />
        <g transform="rotate(-10 94 91)">
          <rect x="66" y="61" width="58" height="58" rx="16" fill="#fff" stroke="#dbe7ff" />
          <path
            d="M78 84Q95 69 112 84M84 91Q95 81 106 91M90 98Q95 93 100 98"
            stroke="#3967ed"
            strokeWidth="4.8"
            strokeLinecap="round"
          />
          <circle cx="95" cy="104" r="2.6" fill="#3967ed" />
        </g>
        <g transform="rotate(9 333 146)">
          <rect x="300" y="113" width="66" height="66" rx="20" fill="white" stroke="#dbe7ff" />
          <circle cx="333" cy="146" r="23" fill="#0cb992" />
          <path
            d="M322 146L330 154L345 138"
            stroke="white"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
    </svg>
  )
}
