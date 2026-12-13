import React, { useLayoutEffect, useRef } from 'react'
import { Composition, registerRoot, useCurrentFrame, useVideoConfig } from 'remotion'
import { createOrbit } from '../orbit.js'

const ease = (t, a, b) => {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)))
  return u * u * (3 - 2 * u)
}
function Film() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const canvas = useRef(null)
  const draw = useRef(null)
  const t = frame / fps
  const wide = ease(t, 0, 5.8)
  const reveal = ease(t, 6.2, 9.6)
  useLayoutEffect(() => {
    draw.current ||= createOrbit(canvas.current)
    draw.current(t * 2.2, {
      angle: 0.48 - 0.87 * wide + 0.09 * Math.sin(t * 0.64),
      elevation: 0.04 + 0.52 * wide - 0.25 * reveal,
      scale: 3.9 - 2.85 * wide - 0.29 * reveal,
      x: -198 * (1 - wide) + 235 * reveal,
      y: 425 * (1 - wide) + 12 * Math.sin(t * 0.91),
    })
  }, [t])
  const fade = ease(t, 7.45, 9.4)
  return (
    <div style={{ background: '#04051a', width: '100%', height: '100%', color: '#fffaf3' }}>
      <div style={{ opacity: (0.35 + 0.65 * ease(t, 0, 0.75)) * (1 - ease(t, 11.3, 12)) }}>
        <canvas ref={canvas} width="1280" height="720" />
        <div
          style={{
            position: 'absolute',
            top: 247,
            left: 104,
            opacity: fade,
            transform: 'translateY(' + (28 - fade * 28) + 'px)',
            fontFamily: 'Arial, Microsoft YaHei, sans-serif',
          }}
        >
          <div style={{ fontSize: 17, color: '#9eecff', letterSpacing: 7, fontWeight: 600 }}>
            STARDUST FILMS
          </div>
          <div style={{ fontSize: 125, lineHeight: 1.26, fontWeight: 800, letterSpacing: -6 }}>ORBIT</div>
          <div style={{ fontSize: 25, fontWeight: 500, letterSpacing: 19 }}>星环</div>
        </div>
      </div>
    </div>
  )
}
registerRoot(() => (
  <Composition id="Orbit" component={Film} durationInFrames={360} width={1280} height={720} fps={30} />
))
