import { useEffect, useRef, useState } from 'react'
import type { ScenarioScene } from '../../lib/types'
import { isSafeHttpUrl, youtubeEmbedUrl } from '../../lib/media'
import { cx } from '../../components/ui'
import SceneArt from './SceneArt'
import { resolveVisual, voiceFor } from './visual'

const VOICE_KEY = 'yijia.scenario.voice'

function MediaOverride({ scene }: { scene: ScenarioScene }) {
  const embed = youtubeEmbedUrl(scene.media_url)
  if (embed) return <iframe className="aspect-video w-full" src={embed} title={scene.location ?? '場景'} allowFullScreen loading="lazy" />
  if (!isSafeHttpUrl(scene.media_url)) return null
  if (/\.(mp4|webm)(\?|$)/i.test(scene.media_url)) return <video className="aspect-video w-full bg-black" src={scene.media_url} controls playsInline autoPlay />
  if (/\.(png|jpe?g|webp|gif|avif)(\?|$)/i.test(scene.media_url)) return <img className="aspect-video w-full object-cover" src={scene.media_url} alt={scene.location ?? '場景'} />
  return null
}

/** 逐字顯示。wait = 尚未開始(空白),run = 逐字播放,static = 直接全部顯示。 */
type TypeMode = 'wait' | 'run' | 'static'
function useTypewriter(text: string, mode: TypeMode, speed = 45) {
  const [n, setN] = useState(mode === 'static' ? text.length : 0)
  useEffect(() => {
    if (mode === 'static') { setN(text.length); return }
    setN(0)
    if (mode === 'wait' || !text) return
    const t = setInterval(() => setN((v) => (v >= text.length ? v : v + 1)), speed)
    return () => clearInterval(t)
  }, [text, mode, speed])
  return { shown: text.slice(0, n), done: n >= text.length }
}

function speechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined'
}

function speak(parts: { text: string; pitch: number; rate: number }[]) {
  if (!speechSupported()) return
  const synth = window.speechSynthesis
  synth.cancel()
  const voices = synth.getVoices()
  const voice = voices.find((v) => /zh[-_]TW/i.test(v.lang)) ?? voices.find((v) => /^zh/i.test(v.lang))
  for (const p of parts) {
    if (!p.text) continue
    const u = new SpeechSynthesisUtterance(p.text)
    u.lang = 'zh-TW'
    if (voice) u.voice = voice
    u.pitch = p.pitch
    u.rate = p.rate
    synth.speak(u)
  }
}

/**
 * 情境劇舞台:插圖(或管理員指定的影片/圖片)+ 旁白 + 逐字對話框 + 可選配音。
 * onReady 在台詞播完(或被點擊跳過)時呼叫,讓外層決定何時顯示選項。
 */
export default function SceneStage({ scene, animate = true, onReady }: { scene: ScenarioScene; animate?: boolean; onReady?: () => void }) {
  const visual = resolveVisual(scene)
  const [voiceOn, setVoiceOn] = useState(() => {
    try { return localStorage.getItem(VOICE_KEY) === '1' } catch { return false }
  })
  const [skipped, setSkipped] = useState(false)
  const typing = animate && !skipped
  const narr = useTypewriter(scene.narration ?? '', typing ? 'run' : 'static', 28)
  const line = useTypewriter(scene.line ?? '', !typing ? 'static' : narr.done ? 'run' : 'wait', 55)
  const done = narr.done && line.done
  const readyRef = useRef(onReady)
  readyRef.current = onReady

  useEffect(() => { if (done) readyRef.current?.() }, [done, scene.id])

  useEffect(() => {
    if (!voiceOn || !animate) return
    speak([
      { text: scene.narration ?? '', pitch: 1, rate: 1.1 },
      { text: scene.line ?? '', ...voiceFor(visual.customer) },
    ])
    return () => { if (speechSupported()) window.speechSynthesis.cancel() }
    // 只在換場景或切換配音時重念
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene.id, voiceOn])

  function toggleVoice() {
    const v = !voiceOn
    setVoiceOn(v)
    try { localStorage.setItem(VOICE_KEY, v ? '1' : '0') } catch { /* 無痕模式 */ }
    if (!v && speechSupported()) window.speechSynthesis.cancel()
  }

  function skip() {
    setSkipped(true)
  }

  const hasMedia = Boolean(youtubeEmbedUrl(scene.media_url) || isSafeHttpUrl(scene.media_url))

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-sm" onClick={done ? undefined : skip}>
      <div className="relative bg-black">
        {hasMedia ? <MediaOverride scene={scene} /> : <SceneArt key={scene.id} visual={visual} ending={scene.ending_type} className="block aspect-video w-full" />}
        {scene.location && (
          <div className="pointer-events-none absolute left-2 top-2 rounded-full bg-black/55 px-2.5 py-1 text-xs font-medium text-white">📍 {scene.location}</div>
        )}
        {speechSupported() && (
          <button type="button" onClick={(e) => { e.stopPropagation(); toggleVoice() }}
            className="absolute right-2 top-2 rounded-full bg-black/55 px-2.5 py-1 text-xs text-white" aria-pressed={voiceOn}>
            {voiceOn ? '🔊 配音開' : '🔇 配音關'}
          </button>
        )}
      </div>

      <div className="space-y-3 p-4">
        {scene.narration && (
          <p className="text-sm leading-relaxed text-muted">
            {narr.shown}{!narr.done && <span className="sa-caret">▍</span>}
          </p>
        )}
        {scene.line && narr.done && (
          <div className="sa-fade-in rounded-xl border-2 border-ink/80 bg-subtle px-4 pb-3 pt-4 relative">
            {scene.speaker && (
              <span className="absolute -top-3 left-3 rounded-md bg-ink px-2 py-0.5 text-xs font-bold text-page">{scene.speaker}</span>
            )}
            <p className="text-base font-medium leading-relaxed">
              「{line.shown}{!line.done && <span className="sa-caret">▍</span>}{line.done && '」'}
            </p>
          </div>
        )}
        {!done && <div className={cx('text-right text-xs text-muted')}>點一下跳過 ▸</div>}
      </div>
    </div>
  )
}
