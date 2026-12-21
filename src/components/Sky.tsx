export function Sky({ crop = 'bottom' }: { crop?: 'center' | 'bottom' }) {
  return (
    <div className="sky" aria-hidden="true">
      <svg className="sky-landscape" viewBox="0 0 600 450" preserveAspectRatio={crop === 'center' ? 'xMidYMid slice' : 'xMidYMax slice'}>
        <path className="sky-line" d="M68 128h86m-62 9h35m319-36h81m-58 9h35M122 196h50m258-38h88m-69 9h46" />
        <circle className="sky-halo" cx="312" cy="207" r="112" />
        <circle className="sky-halo" cx="312" cy="207" r="99" />
        <circle className="sky-sun" cx="312" cy="207" r="77" />
        <path className="sky-ridge sky-ridge-far" d="M0 297c63 2 112-69 171-70 65-1 83 71 155 65 78-6 100-73 174-67 40 4 77 33 100 37v188H0Z" />
        <path className="sky-ridge sky-ridge-middle" d="M0 328c73-32 122-35 178-18 53 16 93 16 135-5 58-29 103-45 160-32 64 14 100 45 127 45v132H0Z" />
        <path className="sky-ridge sky-ridge-near" d="M0 337c66-7 115 29 193 32 65 2 105-42 175-46 70-4 112 33 232 14v113H0Z" />
        <path className="sky-trail" d="M534 450c-56-38-168-29-201-56-22-18 51-31 66-47 7-7-1-15-8-18 28 6 37 16 22 26-19 14-73 27-43 36 40 12 163 11 230 43v16Z" />
        <path className="sky-line sky-contours" d="M0 381c123-8 175 60 291 40m-291-14c117-7 143 49 255 42m197-75c59 10 97 13 148-1m-127 18c46 9 82 10 127 2" />
      </svg>
      <span className="sky-caption">The other side of someday</span>
    </div>
  )
}
