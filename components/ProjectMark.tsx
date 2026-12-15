export default function ProjectMark({ index }: { index: number }) {
  return (
    <svg aria-hidden="true" width="112" height="74" viewBox="0 0 112 74" fill="none" stroke="currentColor" strokeWidth=".9">
      {index === 0 && Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x="32" y="13" width="48" height="48" rx="9" opacity={0.22 + i * .065}
          transform={`rotate(${i * 6} 56 37)`} />
      ))}
      {index === 1 && <g transform="rotate(-28 56 37)">
        <circle cx="56" cy="37" r="30" />
        {[10, 19, 26].map(r => <ellipse key={r} cx="56" cy="37" rx={r} ry="30" opacity=".68" />)}
        {[-20, -10, 0, 10, 20].map(y => <ellipse key={y} cx="56" cy={37 + y} rx={Math.sqrt(900 - y*y)} ry="4" opacity=".55" />)}
        <ellipse cx="56" cy="37" rx="51" ry="10" />
        <circle cx="98" cy="31.3" r="2.6" fill="currentColor" />
      </g>}
      {index === 2 && Array.from({ length: 14 }, (_, i) => (
        <path key={i} d={`M4 ${38+i} Q24 ${i*3} 48 ${34+i*2} T108 ${26+i}`} opacity={1 - i*.05} />
      ))}
      {index === 3 && Array.from({ length: 6 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 60} 56 37)`}>
          <path d="M56 6 83 52H29Z" opacity=".55" />
          <circle cx="56" cy="6" r="2.5" fill="currentColor" />
          <circle cx="56" cy="22" r="15" opacity=".6" />
        </g>
      ))}
    </svg>
  )
}
