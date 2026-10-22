// Clean Logoipsum SVGs optimized for the light theme

// 1. Blue bracket/shape with Logoipsum text
export function Logo01(props) {
  return (
    <svg
      role="img"
      viewBox="0 0 178 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-8 w-auto shrink-0 select-none opacity-85 transition-opacity hover:opacity-100"
      {...props}
    >
      <path
        d="M12.5 4C6.5 7.5 2 13.5 2 20.5C2 27.5 6.5 33.5 12.5 37"
        stroke="#2563EB"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <text
        x="24"
        y="26"
        fill="#0f2f24"
        fontSize="22"
        fontWeight="700"
        fontFamily="system-ui, -apple-system, sans-serif"
        letterSpacing="-0.5px"
      >
        Logoipsum
      </text>
    </svg>
  )
}

// 2. Teal 4-petal flower shape with dark navy background and Logoipsum text
export function Logo02(props) {
  return (
    <svg
      role="img"
      viewBox="0 0 186 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-8 w-auto shrink-0 select-none opacity-85 transition-opacity hover:opacity-100"
      {...props}
    >
      <circle cx="18" cy="18" r="16" fill="#0f2f24" />
      <path
        d="M18 6C18 12.6274 12.6274 18 6 18C12.6274 18 18 23.3726 18 30C18 23.3726 23.3726 18 30 18C23.3726 18 18 12.6274 18 6Z"
        fill="#2DD4BF"
      />
      <text
        x="42"
        y="25"
        fill="#0f2f24"
        fontSize="21"
        fontWeight="700"
        fontFamily="system-ui, -apple-system, sans-serif"
        letterSpacing="-0.5px"
      >
        Logoipsum
      </text>
    </svg>
  )
}

// 3. Orange sunburst/gear wheel with Logoipsum text
export function Logo03(props) {
  return (
    <svg
      role="img"
      viewBox="0 0 178 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-8 w-auto shrink-0 select-none opacity-85 transition-opacity hover:opacity-100"
      {...props}
    >
      <g transform="translate(18, 18)">
        <circle cx="0" cy="0" r="5" fill="#FF6B00" />
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
          <rect
            key={deg}
            x="-1.5"
            y="-14"
            width="3"
            height="6"
            rx="1.5"
            fill="#FF6B00"
            transform={`rotate(${deg})`}
          />
        ))}
      </g>
      <text
        x="40"
        y="25"
        fill="#0f2f24"
        fontSize="21"
        fontWeight="700"
        fontFamily="system-ui, -apple-system, sans-serif"
        letterSpacing="-0.5px"
      >
        Logoipsum
      </text>
    </svg>
  )
}

// 4. Red/Coral circle with lightning bolt and Logoipsum text
export function Logo04(props) {
  return (
    <svg
      role="img"
      viewBox="0 0 178 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-8 w-auto shrink-0 select-none opacity-85 transition-opacity hover:opacity-100"
      {...props}
    >
      <circle cx="18" cy="18" r="16" fill="#F43F5E" />
      <path
        d="M19 8L12 19H18L17 28L24 17H18L19 8Z"
        fill="#FFFFFF"
        strokeLinejoin="round"
      />
      <text
        x="42"
        y="25"
        fill="#0f2f24"
        fontSize="21"
        fontWeight="700"
        fontFamily="system-ui, -apple-system, sans-serif"
        letterSpacing="-0.5px"
      >
        Logoipsum
      </text>
    </svg>
  )
}

// 5. Purple circle with 4 dots and Logoipsum text
export function Logo05(props) {
  return (
    <svg
      role="img"
      viewBox="0 0 178 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-8 w-auto shrink-0 select-none opacity-85 transition-opacity hover:opacity-100"
      {...props}
    >
      <circle cx="18" cy="18" r="16" fill="#7C3AED" />
      <circle cx="18" cy="11" r="2.5" fill="#FFFFFF" />
      <circle cx="25" cy="18" r="2.5" fill="#FFFFFF" />
      <circle cx="18" cy="25" r="2.5" fill="#FFFFFF" />
      <circle cx="11" cy="18" r="2.5" fill="#FFFFFF" />
      <text
        x="42"
        y="25"
        fill="#0f2f24"
        fontSize="21"
        fontWeight="700"
        fontFamily="system-ui, -apple-system, sans-serif"
        letterSpacing="-0.5px"
      >
        Logoipsum
      </text>
    </svg>
  )
}

// 6. Violet rocket with bright blue/indigo Logoipsum text
export function Logo06(props) {
  return (
    <svg
      role="img"
      viewBox="0 0 186 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-8 w-auto shrink-0 select-none opacity-85 transition-opacity hover:opacity-100"
      {...props}
    >
      <g transform="translate(6, 4)">
        <path
          d="M12 2C16 6 22 14 24 20C18 22 10 18 6 12C8 8 10 4 12 2Z"
          fill="#4338CA"
        />
        <path
          d="M18 14L28 24L22 26L18 22L14 26L12 20L18 14Z"
          fill="#818CF8"
        />
        <circle cx="16" cy="12" r="2" fill="#FFFFFF" />
      </g>
      <text
        x="44"
        y="25"
        fill="#0f2f24"
        fontSize="21"
        fontWeight="700"
        fontFamily="system-ui, -apple-system, sans-serif"
        letterSpacing="-0.5px"
      >
        Logoipsum
      </text>
    </svg>
  )
}

// 7. Slate circle with 3 wavy lines and slate lowercase logoipsum text
export function Logo07(props) {
  return (
    <svg
      role="img"
      viewBox="0 0 178 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-8 w-auto shrink-0 select-none opacity-70 transition-opacity hover:opacity-100"
      {...props}
    >
      <circle cx="18" cy="18" r="15" stroke="#475569" strokeWidth="2.5" />
      <path
        d="M10 14C12 12 15 12 18 14C21 16 24 16 26 14"
        stroke="#475569"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M10 18C12 16 15 16 18 18C21 20 24 20 26 18"
        stroke="#475569"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M10 22C12 20 15 20 18 22C21 24 24 24 26 22"
        stroke="#475569"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <text
        x="42"
        y="25"
        fill="#475569"
        fontSize="21"
        fontWeight="600"
        fontFamily="system-ui, -apple-system, sans-serif"
        letterSpacing="-0.5px"
      >
        logoipsum
      </text>
    </svg>
  )
}

// 8. Slate circle with sunset & waves, and slate lowercase logoipsum text
export function Logo08(props) {
  return (
    <svg
      role="img"
      viewBox="0 0 178 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-8 w-auto shrink-0 select-none opacity-70 transition-opacity hover:opacity-100"
      {...props}
    >
      <path
        d="M9 16C9 10 13 6 18 6C23 6 27 10 27 16H9Z"
        fill="#475569"
      />
      <path
        d="M8 20C11 19 14 19 18 20C22 21 25 21 28 20"
        stroke="#475569"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M8 24C11 23 14 23 18 24C22 25 25 25 28 24"
        stroke="#475569"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <text
        x="42"
        y="25"
        fill="#475569"
        fontSize="21"
        fontWeight="600"
        fontFamily="system-ui, -apple-system, sans-serif"
        letterSpacing="-0.5px"
      >
        logoipsum
      </text>
    </svg>
  )
}
