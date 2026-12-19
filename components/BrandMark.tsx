export default function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M16 2L28 9V23L16 30L4 23V9L16 2Z"
        fill="#0B131E"
        stroke="#C88A2E"
        strokeWidth="2"
      />
      <path d="M16 2V16L28 9" stroke="#C88A2E" strokeWidth="1.5" strokeOpacity="0.65" />
      <path d="M16 16L4 9" stroke="#C88A2E" strokeWidth="1.5" strokeOpacity="0.65" />
      <path d="M16 16V30" stroke="#C88A2E" strokeWidth="1.5" strokeOpacity="0.65" />
      <polygon points="16,9 22,13 22,19 16,23 10,19 10,13" fill="#C88A2E" />
    </svg>
  );
}
