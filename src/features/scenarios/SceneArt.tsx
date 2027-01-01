/**
 * 情境劇動畫插圖:純 SVG 繪製,不需外部圖片/網路。
 * 依 SceneVisual 組合「背景 + 道具 + 技師 + 客戶(表情)」,以 CSS 動畫呈現人物進場、生氣發抖、滴水、電話鈴響等效果。
 * 注意:CSS transform 會覆蓋 SVG transform 屬性,所以動畫一律掛在「沒有 transform 屬性」的內層 <g> 上。
 */
import type { ReactNode } from 'react'
import type { EndingType } from '../../lib/types'
import type { CustomerLook, Mood, Prop, SceneVisual } from './visual'

type Look = CustomerLook | 'tech' | 'agent'

const SKIN: Record<Look, string> = { tech: '#f1c7a0', auntie: '#f3cfb0', man: '#e3b086', grandma: '#f0d2bb', agent: '#f3cfb0', none: '#f1c7a0' }
const SHIRT: Record<Look, string> = { tech: '#1e3a8a', auntie: '#db2777', man: '#4d7c0f', grandma: '#9f1239', agent: '#0f766e', none: '#888' }
const INK = '#1f2937'

// ---------------------------------------------------------------- 人物

function Hair({ look }: { look: Look }) {
  switch (look) {
    case 'tech':
      return (
        <g>
          <rect x={-25} y={-114} width={6} height={12} rx={2} fill="#2b2b2b" />
          <rect x={19} y={-114} width={6} height={12} rx={2} fill="#2b2b2b" />
          <path d="M-26,-112 Q-27,-142 0,-142 Q27,-142 26,-112 Z" fill="#1e40af" />
          <path d="M4,-115 L38,-116 Q41,-111 34,-109 L4,-110 Z" fill="#1e3a8a" />
          <circle cx={0} cy={-128} r={5} fill="#f97316" />
        </g>
      )
    case 'man':
      return <path d="M-25,-104 Q-29,-140 0,-139 Q28,-139 25,-104 Q23,-121 10,-124 Q-6,-128 -16,-120 Q-22,-114 -25,-104 Z" fill="#1c1917" />
    case 'auntie':
      return (
        <g fill="#4a2c20">
          <path d="M-26,-100 Q-30,-138 0,-140 Q30,-138 26,-100 Q20,-124 0,-126 Q-20,-124 -26,-100 Z" />
          {[[-24, -112], [-21, -126], [-12, -135], [0, -138], [12, -135], [21, -126], [24, -112], [-26, -100], [26, -100]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={8} />
          ))}
        </g>
      )
    case 'grandma':
      return (
        <g fill="#d4d4d8">
          <circle cx={0} cy={-142} r={11} />
          <path d="M-26,-102 Q-29,-138 0,-139 Q29,-138 26,-102 Q22,-124 0,-127 Q-22,-124 -26,-102 Z" />
        </g>
      )
    case 'agent':
      return (
        <g>
          <path d="M-27,-80 Q-32,-140 0,-140 Q32,-140 27,-80 L20,-80 Q24,-118 0,-124 Q-24,-118 -20,-80 Z" fill="#292524" />
          <path d="M-27,-108 Q-27,-140 0,-140 Q27,-140 27,-108" fill="none" stroke="#475569" strokeWidth={3} />
          <rect x={-31} y={-114} width={8} height={14} rx={3} fill="#475569" />
          <path d="M-27,-102 Q-24,-88 -8,-92" fill="none" stroke="#475569" strokeWidth={2} />
          <circle cx={-8} cy={-92} r={2.5} fill="#475569" />
        </g>
      )
    default:
      return null
  }
}

function Face({ mood, look }: { mood: Mood; look: Look }) {
  const stroke = { stroke: INK, strokeWidth: 2.2, strokeLinecap: 'round' as const, fill: 'none' }
  const eyes =
    mood === 'happy' ? (
      <g {...stroke}><path d="M-13,-109 Q-9,-115 -5,-109" /><path d="M5,-109 Q9,-115 13,-109" /></g>
    ) : mood === 'surprised' ? (
      <g><circle cx={-9} cy={-110} r={4} fill="#fff" stroke={INK} strokeWidth={1.5} /><circle cx={9} cy={-110} r={4} fill="#fff" stroke={INK} strokeWidth={1.5} /><circle cx={-9} cy={-110} r={1.6} fill={INK} /><circle cx={9} cy={-110} r={1.6} fill={INK} /></g>
    ) : (
      <g fill={INK}><circle cx={-9} cy={mood === 'sad' ? -108 : -110} r={2.6} /><circle cx={9} cy={mood === 'sad' ? -108 : -110} r={2.6} /></g>
    )
  const brows = {
    neutral: 'M-14,-118 L-5,-118 M5,-118 L14,-118',
    angry: 'M-15,-122 L-4,-116 M15,-122 L4,-116',
    worried: 'M-14,-117 L-5,-122 M14,-117 L5,-122',
    sad: 'M-14,-116 L-5,-120 M14,-116 L5,-120',
    happy: 'M-14,-121 Q-9,-124 -4,-121 M4,-121 Q9,-124 14,-121',
    surprised: 'M-14,-124 Q-9,-127 -4,-124 M4,-124 Q9,-127 14,-124',
  }[mood]
  const mouth = {
    neutral: <path d="M-6,-96 Q0,-93 6,-96" {...stroke} />,
    angry: <path d="M-8,-92 Q0,-101 8,-92 Z" fill="#7f1d1d" stroke={INK} strokeWidth={1.5} strokeLinejoin="round" />,
    worried: <path d="M-8,-95 q2.7,-3 5.3,0 q2.7,3 5.3,0 q2.7,-3 5.3,0" {...stroke} />,
    sad: <path d="M-6,-93 Q0,-98 6,-93" {...stroke} />,
    happy: <path d="M-9,-99 Q0,-86 9,-99 Z" fill="#9f1239" stroke={INK} strokeWidth={1.5} strokeLinejoin="round" />,
    surprised: <ellipse cx={0} cy={-95} rx={4} ry={5} fill="#7f1d1d" stroke={INK} strokeWidth={1.5} />,
  }[mood]
  return (
    <g>
      {mood === 'angry' && <ellipse cx={0} cy={-104} rx={21} ry={18} fill="#ef4444" opacity={0.22} />}
      {(mood === 'happy' || mood === 'surprised') && (
        <g fill="#fb7185" opacity={0.45}><ellipse cx={-15} cy={-100} rx={5} ry={3} /><ellipse cx={15} cy={-100} rx={5} ry={3} /></g>
      )}
      {eyes}
      <path d={brows} {...stroke} strokeWidth={2.6} />
      {mouth}
      {look === 'grandma' && (
        <g fill="none" stroke="#78716c" strokeWidth={1.6}>
          <circle cx={-9} cy={-110} r={6.5} /><circle cx={9} cy={-110} r={6.5} /><path d="M-2.5,-110 L2.5,-110" />
        </g>
      )}
    </g>
  )
}

function Emote({ mood }: { mood: Mood }) {
  if (mood === 'angry')
    return (
      <g transform="translate(24 -134)">
        <g className="sa-pulse">
          <path d="M-7,-2 Q-3,-3 -2,-7 M2,-7 Q3,-3 7,-2 M7,2 Q3,3 2,7 M-2,7 Q-3,3 -7,2" fill="none" stroke="#dc2626" strokeWidth={2.6} strokeLinecap="round" />
        </g>
      </g>
    )
  if (mood === 'worried' || mood === 'sad')
    return (
      <g transform="translate(25 -122)">
        <g className="sa-sweat"><path d="M0,-6 Q5,2 0,5 Q-5,2 0,-6 Z" fill="#60a5fa" stroke="#2563eb" strokeWidth={0.8} /></g>
      </g>
    )
  if (mood === 'happy')
    return (
      <g>
        {[[-30, -136, 0], [30, -128, 0.6], [-34, -100, 1.1]].map(([x, y, d], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <g className="sa-twinkle" style={{ animationDelay: `${d}s` }}>
              <path d="M0,-5 L1.3,-1.3 L5,0 L1.3,1.3 L0,5 L-1.3,1.3 L-5,0 L-1.3,-1.3 Z" fill="#facc15" />
            </g>
          </g>
        ))}
      </g>
    )
  if (mood === 'surprised')
    return <g transform="translate(26 -136)"><g className="sa-pulse"><text fontSize={16} fontWeight={700} fill="#dc2626" textAnchor="middle">!</text></g></g>
  return null
}

function TabletShot() {
  // 平板畫面:角閥鏽蝕照片
  return (
    <g>
      <rect x={-24} y={-64} width={48} height={32} rx={3} fill="#111827" />
      <rect x={-21} y={-61} width={42} height={26} fill="#cbd5e1" />
      <rect x={-3} y={-61} width={6} height={10} fill="#94a3b8" />
      <rect x={-8} y={-52} width={16} height={9} rx={2} fill="#b45309" />
      <circle cx={-4} cy={-48} r={1.6} fill="#7c2d12" /><circle cx={3} cy={-49} r={1.2} fill="#7c2d12" />
      <circle cx={0} cy={-39} r={1.5} fill="#3b82f6" />
      <circle cx={-27} cy={-46} r={5} fill="#f1c7a0" /><circle cx={27} cy={-46} r={5} fill="#f1c7a0" />
    </g>
  )
}

function Person({ x, y = 225, look, mood, flip, scale = 1, holdTablet, enter }: {
  x: number; y?: number; look: Look; mood: Mood; flip?: boolean; scale?: number; holdTablet?: boolean; enter?: 'l' | 'r'
}) {
  const skin = SKIN[look]
  const shirt = SHIRT[look]
  const crossed = mood === 'angry' && !holdTablet
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      {/* 鏡像人物的 translateX 方向相反,所以進場方向要跟著翻 */}
      <g className={enter ? `sa-enter-${(enter === 'r') !== Boolean(flip) ? 'r' : 'l'}` : undefined} style={enter === 'r' ? { animationDelay: '.15s' } : undefined}>
        <g className={mood === 'angry' ? 'sa-shake' : 'sa-idle'}>
          {/* 身體 */}
          <path d="M-40,2 L-40,-52 Q-40,-78 -16,-80 L16,-80 Q40,-78 40,-52 L40,2 Z" fill={shirt} />
          {look === 'tech' && (
            <g>
              <rect x={-40} y={-50} width={80} height={5} fill="#f97316" />
              <rect x={10} y={-72} width={20} height={11} rx={2} fill="#fff" />
              <text x={20} y={-63.5} fontSize={6.5} fontWeight={700} fill="#1e3a8a" textAnchor="middle">億家</text>
              <rect x={-28} y={-74} width={4} height={16} rx={1} fill="#9ca3af" />
            </g>
          )}
          {look === 'auntie' && (
            <g fill="#fbcfe8" opacity={0.8}>
              {[[-25, -60], [-8, -40], [15, -62], [27, -30], [-28, -20], [5, -18]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={3.5} />)}
            </g>
          )}
          {look === 'man' && <path d="M-10,-80 L0,-66 L10,-80" fill="#365314" />}
          {look === 'grandma' && (
            <g><path d="M-12,-80 L0,-52 L12,-80 Z" fill="#fde68a" /><circle cx={6} cy={-45} r={2} fill="#fde68a" /><circle cx={6} cy={-32} r={2} fill="#fde68a" /></g>
          )}
          {/* 手臂 */}
          {crossed ? (
            <g>
              <rect x={-36} y={-48} width={72} height={17} rx={8.5} fill={shirt} stroke="#00000033" strokeWidth={1.2} />
              <circle cx={-30} cy={-40} r={6} fill={skin} /><circle cx={30} cy={-40} r={6} fill={skin} />
            </g>
          ) : (
            <g fill="#00000022"><rect x={-39} y={-58} width={4} height={60} rx={2} /><rect x={35} y={-58} width={4} height={60} rx={2} /></g>
          )}
          {holdTablet && <TabletShot />}
          {/* 頭 */}
          <rect x={-7} y={-90} width={14} height={13} fill={skin} />
          <circle cx={-24} cy={-106} r={5} fill={skin} /><circle cx={24} cy={-106} r={5} fill={skin} />
          <ellipse cx={0} cy={-108} rx={24} ry={27} fill={skin} />
          <Hair look={look} />
          <Face mood={mood} look={look} />
          <Emote mood={mood} />
        </g>
      </g>
    </g>
  )
}

// ---------------------------------------------------------------- 背景

function Wall({ fill, floor }: { fill: string; floor: string }) {
  return (
    <g>
      <rect width={400} height={170} fill={fill} />
      <rect y={170} width={400} height={55} fill={floor} />
      <rect y={166} width={400} height={5} fill="#00000014" />
    </g>
  )
}

function Tiles({ x, y, w, h, size, color }: { x: number; y: number; w: number; h: number; size: number; color: string }) {
  const lines: ReactNode[] = []
  for (let i = x + size; i < x + w; i += size) lines.push(<line key={`v${i}`} x1={i} y1={y} x2={i} y2={y + h} />)
  for (let j = y + size; j < y + h; j += size) lines.push(<line key={`h${j}`} x1={x} y1={j} x2={x + w} y2={j} />)
  return <g stroke={color} strokeWidth={1}>{lines}</g>
}

function Kitchen() {
  return (
    <g>
      <Wall fill="#fdf6e3" floor="#d6d3d1" />
      <Tiles x={0} y={70} w={400} h={50} size={16} color="#e7dcc0" />
      <rect x={14} y={14} width={170} height={46} rx={3} fill="#d4a373" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={20 + i * 41} y={19} width={36} height={36} rx={2} fill="#e0b88a" />)}
      <rect x={248} y={18} width={118} height={62} rx={3} fill="#f8fafc" stroke="#94a3b8" strokeWidth={4} />
      <rect x={252} y={22} width={110} height={54} fill="#bae6fd" />
      <line x1={307} y1={20} x2={307} y2={78} stroke="#94a3b8" strokeWidth={3} />
      <rect x={0} y={118} width={400} height={10} fill="#9ca3af" />
      <rect x={0} y={128} width={400} height={42} fill="#d4a373" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x={6 + i * 50} y={132} width={44} height={34} rx={2} fill="#dfb589" />)}
      <rect x={176} y={113} width={62} height={7} rx={2} fill="#cbd5e1" />
      <path d="M204,113 L204,98 Q204,93 212,93 L220,93" fill="none" stroke="#94a3b8" strokeWidth={4} strokeLinecap="round" />
    </g>
  )
}

function Bathroom() {
  return (
    <g>
      <Wall fill="#e0f2fe" floor="#cbd5e1" />
      <Tiles x={0} y={0} w={400} h={168} size={22} color="#c7e3f4" />
      <Tiles x={0} y={170} w={400} h={55} size={18} color="#b6c2d0" />
      <rect x={168} y={22} width={64} height={72} rx={6} fill="#e2e8f0" stroke="#94a3b8" strokeWidth={3} />
      <path d="M178,34 L196,34 M178,42 L188,42" stroke="#fff" strokeWidth={3} strokeLinecap="round" />
      <rect x={162} y={104} width={76} height={14} rx={6} fill="#fff" stroke="#cbd5e1" />
      <rect x={190} y={118} width={20} height={50} fill="#f8fafc" stroke="#cbd5e1" />
      <line x1={8} y1={16} x2={86} y2={16} stroke="#94a3b8" strokeWidth={3} />
      <path d="M12,18 Q20,90 14,168 L80,168 Q74,90 82,18 Z" fill="#93c5fd" opacity={0.85} />
      <path d="M30,18 Q36,90 30,168 M50,18 Q56,90 50,168 M66,18 Q72,90 66,168" stroke="#60a5fa" strokeWidth={1.5} fill="none" />
    </g>
  )
}

function Balcony({ heater, soot }: { heater: boolean; soot: boolean }) {
  return (
    <g>
      <Wall fill="#e7e5e4" floor="#a8a29e" />
      <Tiles x={0} y={170} w={400} h={55} size={25} color="#8f8a85" />
      {/* 封閉鋁窗 */}
      <rect x={8} y={10} width={384} height={112} fill="#bae6fd" opacity={0.55} />
      {[8, 104, 200, 296, 392].map((x) => <rect key={x} x={x - 3} y={8} width={6} height={116} fill="#9ca3af" />)}
      <rect x={5} y={6} width={390} height={6} fill="#9ca3af" /><rect x={5} y={120} width={390} height={6} fill="#9ca3af" />
      <path d="M30,30 L60,60 M130,25 L170,65 M320,30 L350,60" stroke="#fff" strokeWidth={3} opacity={0.6} />
      <line x1={14} y1={22} x2={150} y2={22} stroke="#78716c" strokeWidth={2} />
      {[30, 70, 110].map((x, i) => <path key={x} d={`M${x},22 l-10,8 l0,22 l20,0 l0,-22 z`} fill={['#fca5a5', '#fde68a', '#a7f3d0'][i]} />)}
      <rect x={18} y={112} width={56} height={58} rx={4} fill="#f5f5f4" stroke="#a8a29e" />
      <circle cx={46} cy={145} r={14} fill="#cbd5e1" stroke="#94a3b8" strokeWidth={3} />
      {heater && <Heater x={200} y={52} soot={soot} />}
    </g>
  )
}

function Heater({ x, y, soot }: { x: number; y: number; soot: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {soot && (
        <g>
          <defs>
            <radialGradient id="sa-soot" cx="50%" cy="80%" r="60%">
              <stop offset="0%" stopColor="#111" stopOpacity={0.85} />
              <stop offset="100%" stopColor="#111" stopOpacity={0} />
            </radialGradient>
          </defs>
          <ellipse cx={0} cy={-14} rx={48} ry={42} fill="url(#sa-soot)" />
        </g>
      )}
      <rect x={-6} y={-40} width={12} height={20} fill="#a8a29e" />
      <rect x={-26} y={-20} width={52} height={70} rx={5} fill="#fafaf9" stroke="#a8a29e" strokeWidth={2} />
      <rect x={-14} y={-8} width={28} height={12} rx={2} fill="#1f2937" />
      <text x={0} y={1.5} fontSize={8} fill="#4ade80" textAnchor="middle" fontFamily="monospace">45°</text>
      <circle cx={0} cy={22} r={5} fill="#f97316" opacity={0.8} />
      {soot &&
        [0, 0.9, 1.8].map((d, i) => (
          <g key={i} transform={`translate(${-14 + i * 14} -24)`}>
            <g className="sa-rise" style={{ animationDelay: `${d}s` }}>
              <path d="M0,0 q-5,-6 0,-12 q5,-6 0,-12" fill="none" stroke="#57534e" strokeWidth={2.5} strokeLinecap="round" />
            </g>
          </g>
        ))}
      {soot && (
        <g transform="translate(36 -30)">
          <g className="sa-pulse">
            <rect x={-14} y={-9} width={28} height={16} rx={8} fill="#dc2626" />
            <text x={0} y={3} fontSize={9} fontWeight={700} fill="#fff" textAnchor="middle">CO</text>
          </g>
        </g>
      )}
    </g>
  )
}

function Living({ tea }: { tea: boolean }) {
  return (
    <g>
      <Wall fill="#f5efe4" floor="#c8a27a" />
      {[180, 195, 210].map((y) => <line key={y} x1={0} y1={y} x2={400} y2={y} stroke="#b08a63" strokeWidth={1} />)}
      <rect x={150} y={22} width={100} height={70} rx={3} fill="#bae6fd" stroke="#e7e5e4" strokeWidth={5} />
      <path d="M142,16 Q150,60 140,100 L160,100 Q164,60 162,16 Z M258,16 Q250,60 260,100 L240,100 Q236,60 238,16 Z" fill="#a78bfa" opacity={0.8} />
      <rect x={30} y={30} width={50} height={38} rx={2} fill="#fde68a" stroke="#a16207" strokeWidth={3} />
      <path d="M36,60 L50,44 L60,54 L66,48 L74,60 Z" fill="#65a30d" />
      <rect x={225} y={112} width={170} height={58} rx={14} fill="#64748b" />
      <rect x={235} y={100} width={150} height={30} rx={12} fill="#7c8aa0" />
      <path d="M372,170 L372,120 M372,130 Q388,118 384,102 M372,140 Q356,130 360,112" stroke="#15803d" strokeWidth={5} fill="none" strokeLinecap="round" />
      <rect x={362} y={160} width={22} height={14} rx={3} fill="#b45309" />
      {tea && (
        <g>
          <rect x={165} y={186} width={70} height={10} rx={3} fill="#92400e" />
          <rect x={178} y={176} width={9} height={10} rx={2} fill="#fff" /><rect x={212} y={176} width={9} height={10} rx={2} fill="#fff" />
        </g>
      )}
    </g>
  )
}

function Door() {
  return (
    <g>
      <Wall fill="#e5e7eb" floor="#9ca3af" />
      <rect x={232} y={14} width={136} height={156} fill="#44403c" />
      <rect x={238} y={20} width={124} height={150} fill="#fde68a" />
      <path d="M238,20 L200,34 L200,174 L238,170 Z" fill="#7c2d12" />
      <circle cx={208} cy={104} r={3} fill="#fbbf24" />
      <rect x={270} y={0} width={60} height={12} rx={2} fill="#1f2937" />
      <text x={300} y={9} fontSize={8} fill="#fff" textAnchor="middle">5F-2</text>
      <rect x={18} y={110} width={84} height={60} rx={3} fill="#a16207" />
      <line x1={60} y1={112} x2={60} y2={168} stroke="#854d0e" strokeWidth={2} />
      <rect x={250} y={170} width={100} height={8} rx={2} fill="#b45309" />
    </g>
  )
}

function Office({ customer, mood, ringing }: { customer: CustomerLook; mood: Mood; ringing: boolean }) {
  return (
    <g>
      <Wall fill="#e2e8f0" floor="#94a3b8" />
      <rect x={16} y={14} width={86} height={24} rx={4} fill="#1e3a8a" />
      <text x={59} y={30} fontSize={11} fontWeight={700} fill="#fff" textAnchor="middle">億家客服中心</text>
      <Person x={150} y={228} look="agent" mood={customer !== 'none' && mood === 'angry' ? 'worried' : 'neutral'} scale={0.85} />
      <rect x={40} y={166} width={320} height={16} rx={3} fill="#64748b" />
      <rect x={40} y={182} width={320} height={43} fill="#475569" />
      <rect x={200} y={116} width={70} height={46} rx={3} fill="#1f2937" />
      <rect x={204} y={120} width={62} height={38} fill="#1e40af" opacity={0.75} />
      <rect x={228} y={162} width={14} height={5} fill="#1f2937" />
      <g transform="translate(300 160)">
        <g className={ringing ? 'sa-ring' : undefined}>
          <rect x={-18} y={-10} width={36} height={14} rx={4} fill="#dc2626" />
          <path d="M-20,-12 Q0,-24 20,-12 L14,-8 Q0,-15 -14,-8 Z" fill="#b91c1c" />
        </g>
      </g>
      {customer !== 'none' && (
        <g>
          <defs><clipPath id="sa-caller"><circle cx={318} cy={72} r={48} /></clipPath></defs>
          <circle cx={318} cy={72} r={52} fill="#fff" />
          <circle cx={318} cy={72} r={48} fill={mood === 'angry' ? '#fecaca' : '#fef3c7'} />
          <g clipPath="url(#sa-caller)"><Person x={318} y={190} look={customer} mood={mood} flip scale={1} /></g>
          <circle cx={318} cy={72} r={50} fill="none" stroke={mood === 'angry' ? '#dc2626' : '#f59e0b'} strokeWidth={3} />
          <rect x={296} y={110} width={44} height={16} rx={8} fill={mood === 'angry' ? '#dc2626' : '#f59e0b'} />
          <text x={318} y={121.5} fontSize={9} fill="#fff" textAnchor="middle">來電中</text>
        </g>
      )}
      {ringing &&
        [0, 0.35].map((d, i) => (
          <g key={i} transform="translate(300 146)">
            <g className="sa-wave" style={{ animationDelay: `${d}s` }}>
              <path d="M-24,-2 Q-28,-10 -21,-16 M24,-2 Q28,-10 21,-16" fill="none" stroke="#dc2626" strokeWidth={2.5} strokeLinecap="round" />
            </g>
          </g>
        ))}
    </g>
  )
}

function News({ caption }: { caption?: string }) {
  const text = caption ?? '社會新聞'
  return (
    <g>
      <rect width={400} height={225} fill="#0b1120" />
      <defs>
        <linearGradient id="sa-night" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e1b4b" /><stop offset="100%" stopColor="#334155" />
        </linearGradient>
      </defs>
      <rect x={10} y={10} width={380} height={170} fill="url(#sa-night)" />
      {[[30, 60, 60, 120], [100, 40, 70, 140], [180, 70, 50, 110], [240, 30, 80, 150], [330, 55, 55, 125]].map(([x, y, w, h], i) => (
        <g key={i}>
          <rect x={x} y={y} width={w} height={h} fill="#1f2937" />
          {Array.from({ length: 12 }).map((_, k) => (
            <rect key={k} x={x + 6 + (k % 3) * (w / 3 - 2)} y={y + 8 + Math.floor(k / 3) * 18} width={8} height={8} fill={(k + i) % 4 === 0 ? '#fde047' : '#374151'} />
          ))}
        </g>
      ))}
      {/* 救護車 */}
      <g transform="translate(150 104)">
        <rect x={0} y={0} width={86} height={34} rx={4} fill="#f8fafc" />
        <rect x={58} y={6} width={22} height={14} rx={2} fill="#93c5fd" />
        <rect x={0} y={22} width={86} height={4} fill="#dc2626" />
        <path d="M24,6 h6 v6 h6 v6 h-6 v6 h-6 v-6 h-6 v-6 h6 z" fill="#dc2626" />
        <circle cx={18} cy={36} r={7} fill="#111827" /><circle cx={68} cy={36} r={7} fill="#111827" />
        <rect x={36} y={-7} width={14} height={7} rx={2} className="sa-siren" />
      </g>
      <g className="sa-pulse"><circle cx={193} cy={110} r={44} fill="#ef4444" opacity={0.2} /></g>
      <rect x={10} y={150} width={380} height={30} fill="#b91c1c" />
      <rect x={10} y={150} width={76} height={30} fill="#fff" />
      <text x={48} y={170} fontSize={12} fontWeight={800} fill="#b91c1c" textAnchor="middle">新聞快報</text>
      <text x={96} y={170.5} fontSize={13} fontWeight={700} fill="#fff">{text}</text>
      <rect x={10} y={184} width={380} height={30} fill="#111827" />
      <svg x={10} y={184} width={380} height={30}>
        <g className="sa-ticker">
          {[0, 1].map((k) => (
            <text key={k} x={8 + k * 560} y={19} fontSize={11} fill="#e5e7eb">
              消防局提醒:熱水器應安裝於通風良好處,室外型熱水器不可裝在封閉陽台 ・ 洗澡時務必開窗 ・ 建議加裝一氧化碳警報器 ・
            </text>
          ))}
        </g>
      </svg>
    </g>
  )
}

// ---------------------------------------------------------------- 近看特寫(道具)

function CloseUp({ prop }: { prop: Prop }) {
  switch (prop) {
    case 'leak':
      return (
        <g>
          <rect x={-60} y={-60} width={120} height={120} fill="#e7dcc0" />
          <rect x={-60} y={34} width={120} height={30} fill="#8b6b4a" />
          <ellipse cx={8} cy={40} rx={30} ry={8} fill="#5b4330" opacity={0.7} />
          <rect x={-6} y={-60} width={12} height={46} fill="#9ca3af" />
          <rect x={-16} y={-16} width={32} height={20} rx={4} fill="#b45309" />
          {[[-9, -10], [6, -6], [-3, 0], [10, 0]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.5} fill="#7c2d12" />)}
          <ellipse cx={-24} cy={-6} rx={9} ry={5} fill="#d1d5db" stroke="#6b7280" />
          <path d="M8,4 Q14,20 40,22" fill="none" stroke="#a1a1aa" strokeWidth={6} strokeLinecap="round" />
          {[0, 0.45, 0.9].map((d, i) => (
            <g key={i} transform="translate(-2 6)">
              <g className="sa-drip" style={{ animationDelay: `${d}s` }}><path d="M0,-3 Q3,2 0,4 Q-3,2 0,-3 Z" fill="#3b82f6" /></g>
            </g>
          ))}
          <ellipse cx={-2} cy={46} rx={18} ry={4} fill="#60a5fa" opacity={0.7} />
        </g>
      )
    case 'rust':
      return (
        <g>
          <rect x={-60} y={-60} width={120} height={120} fill="#d6d3d1" />
          <rect x={-60} y={-10} width={120} height={18} fill="#78716c" />
          <rect x={-18} y={-17} width={36} height={32} rx={4} fill="#9a3412" />
          {[[-10, -8], [4, -11], [10, 4], [-6, 7], [0, -2]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3} fill="#c2410c" />)}
          <path d="M-18,-17 L-24,-24 M18,15 L26,22" stroke="#7c2d12" strokeWidth={2} />
          {[0, 0.5, 1].map((d, i) => (
            <g key={i} transform={`translate(${-8 + i * 8} 16)`}>
              <g className="sa-drip" style={{ animationDelay: `${d}s` }}><rect x={-2} y={-2} width={4} height={3} fill="#c2410c" /></g>
            </g>
          ))}
        </g>
      )
    case 'toilet':
      return (
        <g>
          <rect x={-60} y={-60} width={120} height={120} fill="#e0f2fe" />
          <rect x={-40} y={-40} width={80} height={80} rx={4} fill="#fff" stroke="#94a3b8" strokeWidth={2} />
          <rect x={-38} y={-10} width={76} height={48} fill="#bfdbfe" />
          <rect x={-40} y={-44} width={30} height={6} rx={2} fill="#64748b" />
          <path d="M-14,-40 L-8,-34 L-4,-24 L-8,-14 L-2,-6 L4,2 L0,12 L-4,22" fill="none" stroke="#475569" strokeWidth={1.6} strokeDasharray="2 1.5" />
          <ellipse cx={0} cy={30} rx={14} ry={4} fill="#1f2937" transform="rotate(-10)" />
          <circle cx={-2} cy={24} r={10} fill="none" stroke="#dc2626" strokeWidth={2.5} className="sa-pulse" />
          {[0, 0.6].map((d, i) => (
            <g key={i} transform={`translate(${10 + i * 6} 34)`}>
              <g className="sa-drip" style={{ animationDelay: `${d}s` }}><path d="M0,-3 Q3,2 0,4 Q-3,2 0,-3 Z" fill="#2563eb" /></g>
            </g>
          ))}
        </g>
      )
    case 'flood':
      return (
        <g>
          <rect x={-60} y={-60} width={120} height={120} fill="#e7dcc0" />
          <path d="M-50,-10 Q-20,-14 0,-6" fill="none" stroke="#a1a1aa" strokeWidth={7} strokeLinecap="round" />
          <path d="M4,-6 Q30,0 50,-4" fill="none" stroke="#a1a1aa" strokeWidth={7} strokeLinecap="round" />
          {[-40, -20, 0, 20, 40].map((a, i) => (
            <g key={i} transform={`translate(2 -6) rotate(${a})`}>
              <g className="sa-spray" style={{ animationDelay: `${i * 0.12}s` }}><line x1={0} y1={-4} x2={0} y2={-30} stroke="#3b82f6" strokeWidth={2.5} strokeLinecap="round" /></g>
            </g>
          ))}
          <g className="sa-flood"><rect x={-60} y={20} width={120} height={50} fill="#3b82f6" opacity={0.55} /></g>
        </g>
      )
    case 'heater':
    case 'soot':
      return (
        <g>
          <rect x={-60} y={-60} width={120} height={120} fill="#e7e5e4" />
          <g transform="scale(0.8)"><Heater x={0} y={5} soot={prop === 'soot'} /></g>
        </g>
      )
    case 'tablet':
      return <g><rect x={-60} y={-60} width={120} height={120} fill="#f1f5f9" /><g transform="translate(0 48) scale(2)"><TabletShot /></g></g>
    case 'ambulance':
      return (
        <g>
          <rect x={-60} y={-60} width={120} height={120} fill="#1e293b" />
          <rect x={-34} y={-8} width={68} height={28} rx={4} fill="#f8fafc" />
          <path d="M-14,-2 h5 v5 h5 v5 h-5 v5 h-5 v-5 h-5 v-5 h5 z" fill="#dc2626" />
          <rect x={-6} y={-15} width={12} height={7} rx={2} className="sa-siren" />
        </g>
      )
    case 'phone':
      return (
        <g>
          <rect x={-60} y={-60} width={120} height={120} fill="#fef3c7" />
          <g className="sa-ring"><rect x={-14} y={-24} width={28} height={48} rx={5} fill="#1f2937" /><rect x={-11} y={-19} width={22} height={34} fill="#60a5fa" /></g>
        </g>
      )
  }
}

const CALLOUT_LABEL: Record<Prop, string> = {
  leak: '近看:角閥滲水', rust: '近看:接頭鏽蝕', toilet: '近看:鏈條卡住止水皮', flood: '塑膠軟管爆裂',
  heater: '熱水器', soot: '燻黑・一氧化碳', tablet: '平板照片', phone: '來電', ambulance: '救護車',
}

function Callout({ prop, x, y, r }: { prop: Prop; x: number; y: number; r: number }) {
  const id = `sa-clip-${prop}-${x}`
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="sa-pop">
        <defs><clipPath id={id}><circle r={r} /></clipPath></defs>
        <circle r={r + 4} fill="#fff" />
        <g clipPath={`url(#${id})`}><g transform={`scale(${r / 50})`}><CloseUp prop={prop} /></g></g>
        <circle r={r + 2} fill="none" stroke="#f59e0b" strokeWidth={3} />
        <rect x={-(CALLOUT_LABEL[prop].length * 4.5 + 8)} y={r - 4} width={CALLOUT_LABEL[prop].length * 9 + 16} height={14} rx={7} fill="#f59e0b" />
        <text y={r + 6.5} fontSize={9} fontWeight={700} fill="#fff" textAnchor="middle">{CALLOUT_LABEL[prop]}</text>
      </g>
    </g>
  )
}

// ---------------------------------------------------------------- 組合

export default function SceneArt({ visual, ending, className }: { visual: SceneVisual; ending?: EndingType | null; className?: string }) {
  const { bg, customer, mood, tech, props } = visual
  const screen = bg === 'news' || bg === 'office'
  const showTech = tech !== 'none' && !screen
  const showCustomer = customer !== 'none' && !screen
  const holdTablet = showTech && props.includes('tablet')

  // 哪些道具要用「近看」圓框
  const inScene = new Set<Prop>()
  if (bg === 'balcony') { inScene.add('heater'); if (props.includes('heater')) inScene.add('soot') }
  if (bg === 'office') inScene.add('phone')
  if (bg === 'news') inScene.add('ambulance')
  if (holdTablet) inScene.add('tablet')
  const callouts = props.filter((p) => !inScene.has(p)).slice(0, 2)
  const slots: [number, number, number][] =
    bg === 'office' ? [[86, 92, 44], [150, 44, 26]]
      : !showCustomer ? [[292, 96, 60], [200, 40, 28]]
        : [[200, 56, 40], [200, 150, 26]]

  return (
    <svg viewBox="0 0 400 225" className={className} role="img" aria-label={`${visual.bg} 場景插圖`}>
      {bg === 'kitchen' && <Kitchen />}
      {bg === 'bathroom' && <Bathroom />}
      {bg === 'balcony' && <Balcony heater={props.includes('heater') || props.includes('soot')} soot={props.includes('soot')} />}
      {bg === 'living' && <Living tea={customer === 'grandma'} />}
      {bg === 'door' && <Door />}
      {bg === 'office' && <Office customer={customer} mood={mood} ringing={props.includes('phone')} />}
      {bg === 'news' && <News caption={visual.caption} />}

      {showTech && <Person x={showCustomer ? 100 : 120} look="tech" mood={tech} holdTablet={holdTablet} enter="l" />}
      {showCustomer && <Person x={300} look={customer} mood={mood} flip enter="r" />}
      {callouts.map((p, i) => <Callout key={p} prop={p} x={slots[i][0]} y={slots[i][1]} r={slots[i][2]} />)}

      {ending === 'bad' && (
        <g pointerEvents="none">
          <defs>
            <radialGradient id="sa-vig" cx="50%" cy="50%" r="70%">
              <stop offset="55%" stopColor="#000" stopOpacity={0} /><stop offset="100%" stopColor="#450a0a" stopOpacity={0.6} />
            </radialGradient>
          </defs>
          <rect width={400} height={225} fill="url(#sa-vig)" />
        </g>
      )}
      {ending === 'good' && <rect width={400} height={225} fill="#fde68a" opacity={0.12} pointerEvents="none" />}
    </svg>
  )
}
