import type { ScenarioScene } from '../../lib/types'

/** 情境劇插圖設定。對應 scenario_scenes.visual(jsonb);缺的欄位依地點/說話的人自動推斷。 */
export const BACKGROUNDS = {
  kitchen: '廚房', bathroom: '浴室', balcony: '陽台', living: '客廳', door: '門口', office: '公司客服', news: '新聞畫面',
} as const
export const CUSTOMERS = { auntie: '太太/阿姨', man: '先生', grandma: '奶奶', none: '(不出場)' } as const
export const MOODS = { neutral: '平常', angry: '生氣', worried: '擔心', happy: '開心', sad: '失望', surprised: '驚訝' } as const
export const TECH_MOODS = { neutral: '平常', worried: '緊張', happy: '開心', none: '(不出場)' } as const
export const PROPS = {
  leak: '漏水角閥', rust: '鏽蝕水管', heater: '熱水器', soot: '燻黑/一氧化碳', toilet: '馬桶水箱',
  tablet: '平板給客戶看', phone: '電話鈴響', flood: '軟管爆裂淹水', ambulance: '救護車',
} as const

export type Bg = keyof typeof BACKGROUNDS
export type CustomerLook = keyof typeof CUSTOMERS
export type Mood = keyof typeof MOODS
export type TechMood = keyof typeof TECH_MOODS
export type Prop = keyof typeof PROPS

export interface SceneVisual {
  bg: Bg
  customer: CustomerLook
  mood: Mood
  tech: TechMood
  props: Prop[]
  caption?: string
}

const has = (s: string | null | undefined, ...words: string[]) => Boolean(s && words.some((w) => s.includes(w)))

export function inferBg(location: string | null | undefined): Bg {
  if (has(location, '新聞')) return 'news'
  if (has(location, '客服', '電話', '公司')) return 'office'
  if (has(location, '廚房')) return 'kitchen'
  if (has(location, '浴室', '廁所', '衛浴')) return 'bathroom'
  if (has(location, '陽台')) return 'balcony'
  if (has(location, '門口', '玄關', '門外')) return 'door'
  return 'living'
}

export function inferCustomer(speaker: string | null | undefined): CustomerLook {
  if (!speaker) return 'none'
  if (has(speaker, '奶奶', '阿嬤', '婆婆', '阿婆')) return 'grandma'
  if (has(speaker, '太太', '小姐', '阿姨', '媽', '女士')) return 'auntie'
  return 'man'
}

function pick<T extends string>(value: unknown, allowed: Record<T, string>, fallback: T): T {
  return typeof value === 'string' && value in allowed ? (value as T) : fallback
}

/** 合併管理員設定的 visual 與自動推斷的預設值;未知的值一律退回預設,避免髒資料讓畫面壞掉。 */
export function resolveVisual(scene: Pick<ScenarioScene, 'location' | 'speaker' | 'ending_type'> & { visual?: unknown }): SceneVisual {
  const v = (scene.visual && typeof scene.visual === 'object' ? scene.visual : {}) as Record<string, unknown>
  const bg = pick(v.bg, BACKGROUNDS, inferBg(scene.location))
  const screenOnly = bg === 'news' || bg === 'office'
  const defaultMood: Mood = scene.ending_type === 'good' ? 'happy' : scene.ending_type === 'bad' ? 'angry' : 'neutral'
  const props = Array.isArray(v.props) ? (v.props.filter((p) => typeof p === 'string' && p in PROPS) as Prop[]) : []
  return {
    bg,
    customer: pick(v.customer, CUSTOMERS, bg === 'news' ? 'none' : inferCustomer(scene.speaker)),
    mood: pick(v.mood, MOODS, defaultMood),
    tech: pick(v.tech, TECH_MOODS, screenOnly ? 'none' : scene.ending_type === 'good' ? 'happy' : 'neutral'),
    props,
    caption: typeof v.caption === 'string' && v.caption.trim() ? v.caption.trim() : undefined,
  }
}

/** 語音合成時依角色調整音高/語速。 */
export function voiceFor(look: CustomerLook): { pitch: number; rate: number } {
  switch (look) {
    case 'grandma': return { pitch: 1.3, rate: 0.85 }
    case 'auntie': return { pitch: 1.25, rate: 1.05 }
    case 'man': return { pitch: 0.75, rate: 1 }
    default: return { pitch: 1, rate: 1 }
  }
}
