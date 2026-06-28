// Minimal inline SVG icon set keyed by name.
const paths = {
  merge: <path d="M7 3h6l4 4v3h-2V8h-3V5H8v6H6V4a1 1 0 0 1 1-1zm0 9h10a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1zm1 2v5h8v-5H8z" />,
  split: <path d="M6 3h8l4 4v4h-2V8h-3V5H7v6H5V4a1 1 0 0 1 1-1zm-1 11h14v2H5v-2zm2 4h10v2H7v-2z" />,
  compress: <path d="M4 4h16v4h-2V6H6v2H4V4zm0 12h16v4H4v-4zm2-6h12v4H6v-4zm5-7h2v3h-2V3zm0 14h2v3h-2v-3z" />,
  rotate: <path d="M12 5V2L7 6l5 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z" />,
  image: <path d="M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm1 2v9l4-4 3 3 2-2 3 3V6H6zm2 2a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z" />,
  pdf: <path d="M6 2h8l4 4v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm7 1.5V7h3.5L13 3.5zM8 13h2a2 2 0 1 1 0 4H9v2H8v-6zm1 1v2h1a1 1 0 0 0 0-2H9z" />,
  lock: <path d="M12 2a5 5 0 0 1 5 5v3h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h1V7a5 5 0 0 1 5-5zm3 8V7a3 3 0 1 0-6 0v3h6z" />,
  unlock: <path d="M12 2a5 5 0 0 1 5 5h-2a3 3 0 1 0-6 0v3h9a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h1V7a5 5 0 0 1 5-5z" />,
  magic: <path d="M14 2l1.3 3.7L19 7l-3.7 1.3L14 12l-1.3-3.7L9 7l3.7-1.3L14 2zM5 13l.9 2.6L8.5 16l-2.6.9L5 19.5l-.9-2.6L1.5 16l2.6-.9L5 13zm6.5 1.5L21 22l-1.5 1.5L12 16l-.5-1.5z" />,
  organize: <path d="M4 4h7v7H4V4zm9 0h7v7h-7V4zM4 13h7v7H4v-7zm12.5 0h2v2.5H21v2h-2.5V20h-2v-2.5H14v-2h2.5V13z" />,
  repair: <path d="M14.7 6.3a4 4 0 0 0-5.4 5.2l-6 6 2.2 2.2 6-6a4 4 0 0 0 5.2-5.4l-2.3 2.3-2.1-.6-.6-2.1 2.3-2.3zM3 4l3 3-1.5 1.5L1.5 5.5 3 4z" />,
  word: <path d="M6 2h8l4 4v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm7 1.5V7h3.5L13 3.5zM6.5 12l1 5h1.3l1-3.4 1 3.4h1.3l1-5h-1.3l-.6 3.3-1-3.3h-1.1l-1 3.3-.6-3.3H6.5z" />,
  ppt: <path d="M6 2h8l4 4v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm7 1.5V7h3.5L13 3.5zM8 12h2.4a1.8 1.8 0 0 1 0 3.6H9.3V18H8v-6zm1.3 1.1v1.4h1a.7.7 0 0 0 0-1.4h-1z" />,
  excel: <path d="M6 2h8l4 4v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm7 1.5V7h3.5L13 3.5zM7.6 12l1.4 2.2L7.5 17h1.5l.9-1.5.9 1.5h1.6L13 14.2 14.4 12h-1.5l-.9 1.5L11 12H7.6z" />,
  html: <path d="M4 3h16l-1.4 16.2L12 21l-6.6-1.8L4 3zm3.2 4l.2 2.2h6.8l-.15 1.7-.95 4.3-2.1.6-2.1-.6-.15-1.6h-1.7l.28 2.9 3.65 1 3.65-1 .9-9.2H7.2z" />,
  scan: <path d="M3 5a2 2 0 0 1 2-2h2v2H5v2H3V5zm14-2h2a2 2 0 0 1 2 2v2h-2V5h-2V3zM3 17h2v2h2v2H5a2 2 0 0 1-2-2v-2zm16 0h2v2a2 2 0 0 1-2 2h-2v-2h2v-2zM4 11h16v2H4v-2z" />,
  ocr: <path d="M3 4h6v2H5v3H3V4zm12 0h6v5h-2V6h-4V4zM3 15h2v3h4v2H3v-5zm16 0h2v5h-6v-2h4v-3zM8 8h8v2H8V8zm0 4h8v2H8v-2z" />,
  pdfa: <path d="M6 2h8l4 4v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm7 1.5V7h3.5L13 3.5zM9 12l-2 6h1.4l.4-1.3h2l.4 1.3H12.7L10.8 12H9zm.9 1.6l.6 2h-1.2l.6-2zM13.5 12H15a1.6 1.6 0 0 1 0 3.2h-.5V18h-1v-6zm1 1.1v1h.5a.5.5 0 0 0 0-1h-.5z" />,
  watermark: <path d="M12 2s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11zm0 16a3 3 0 0 0 3-3h-1.5a1.5 1.5 0 0 1-1.5 1.5V18z" />,
  hash: <path d="M9 3h2l-.6 4h3l.6-4h2l-.6 4H18v2h-2.9l-.6 4H18v2h-3.9l-.6 4h-2l.6-4h-3l-.6 4h-2l.6-4H4v-2h2.9l.6-4H4V7h3.5L8 3h1zm-.4 6l-.6 4h3l.6-4h-3z" />,
  edit: <path d="M16.5 3.5l4 4L8 20H4v-4L16.5 3.5zm1.4-1.4l2 2 1.4-1.4a1 1 0 0 0 0-1.4l-.6-.6a1 1 0 0 0-1.4 0L17.9 2.1z" />,
  sign: <path d="M3 17c2 0 3-6 5-6s1 4 3 4 2-7 4-7 1 3 3 3h3v2h-3c-2 0-2-1.5-2.6-1.5S15 19 12 19s-2.2-3-3-3-1.4 4-4.5 4H3v-3z" />,
  compare: <path d="M11 3h2v18h-2V3zM4 6h5v2H6v8h3v2H4V6zm11 0h5v12h-5v-2h3V8h-3V6z" />,
  redact: <path d="M3 6h18v4H3V6zm0 8h11v4H3v-4zm13 0h5v4h-5v-4z" />,
  crop: <path d="M7 2h2v3h6a2 2 0 0 1 2 2v6h3v2h-3v3h-2v-3H9a2 2 0 0 1-2-2V7H4V5h3V2zm2 5v8h6V7H9z" />,
  forms: <path d="M5 3h14a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm2 4v2h6V7H7zm0 4v2h10v-2H7zm0 4v2h10v-2H7zm9-8.2l1 1 2-2-1-1-2 2z" />,
  ai: <path d="M12 2l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5zm7 11l1 2.5L22 17l-2.5 1L18 20l-1-2-2-1 2-1 1-2zM5 14l.8 2.2L8 17l-2.2.8L5 20l-.8-2.2L2 17l2.2-.8L5 14z" />,
  translate: <path d="M4 4h7v2H8.6c.7 2 1.8 3.7 3 5-.6.7-1.3 1.3-2 1.8l.7 1.9c1-.7 1.9-1.5 2.7-2.4.9 1 2 1.9 3.2 2.6l1-1.7c-1-.6-2-1.3-2.8-2.1 1.3-1.5 2.3-3.3 2.9-5.1H20V4h-7V2h-2v2H4zm12.5 8h-1l-3.5 9h2l.8-2h3.4l.8 2h2l-3.5-9zm-1.4 5l.9-2.6.9 2.6h-1.8z" />,
  resize: <path d="M3 3h8v2H5v6H3V3zm18 18h-8v-2h6v-6h2v8zM8 8h8v8H8V8zm2 2v4h4v-4h-4z" />,
  convert: <path d="M7 4h7l4 4v3h-2V9h-3V6H8v5H6V5a1 1 0 0 1 1-1zm10 9v-2l4 3.5-4 3.5v-2H8v2l-4-3.5L8 13v2h9z" />,
  upscale: <path d="M4 4h7v2H6v5H4V4zm9 0h7v7h-2V6h-5V4zM4 13h2v5h5v2H4v-7zm16 0h-2v5h-5v2h7v-7zM9 9h6v6H9V9z" />,
  meme: <path d="M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm3 4a1.3 1.3 0 1 0 0 2.6A1.3 1.3 0 0 0 8 8zm8 0a1.3 1.3 0 1 0 0 2.6A1.3 1.3 0 0 0 16 8zM7.5 13c.6 2 2.3 3.5 4.5 3.5s3.9-1.5 4.5-3.5h-9z" />,
  blur: <path d="M12 3c-3 4-6 7-6 10a6 6 0 0 0 12 0c0-3-3-6-6-10zm-2 9a1 1 0 1 1 0 2 1 1 0 0 1 0-2zm3-1a1 1 0 1 1 0 2 1 1 0 0 1 0-2zm-1 3a1 1 0 1 1 0 2 1 1 0 0 1 0-2z" />,
  palette: <path d="M12 3a9 9 0 0 0 0 18c1.7 0 2-1.2 1.2-2-.8-.9-.2-2 1-2H16a5 5 0 0 0 5-5c0-4.4-4-7-9-7zm-5 8a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm3-4a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z" />,
}

export default function Icon({ name, size = 28, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} aria-hidden="true">
      {paths[name] || paths.pdf}
    </svg>
  )
}
