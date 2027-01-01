import { describe, expect, it } from 'vitest'
import { inferBg, inferCustomer, resolveVisual } from './visual'

describe('情境劇插圖設定', () => {
  it('依地點推斷背景', () => {
    expect(inferBg('陳太太家・廚房')).toBe('kitchen')
    expect(inferBg('公司・客服電話')).toBe('office')
    expect(inferBg('王奶奶家・陽台')).toBe('balcony')
    expect(inferBg('新聞')).toBe('news')
    expect(inferBg(null)).toBe('living')
  })

  it('依說話的人推斷角色', () => {
    expect(inferCustomer('王奶奶')).toBe('grandma')
    expect(inferCustomer('陳太太')).toBe('auntie')
    expect(inferCustomer('林先生')).toBe('man')
    expect(inferCustomer(null)).toBe('none')
  })

  it('沒有設定時自動推斷,結局影響表情', () => {
    const v = resolveVisual({ location: '張先生家・門口', speaker: '張先生', ending_type: 'bad', visual: null })
    expect(v).toMatchObject({ bg: 'door', customer: 'man', mood: 'angry', tech: 'neutral', props: [] })
    expect(resolveVisual({ location: '公司・客服電話', speaker: null, ending_type: null }).tech).toBe('none')
  })

  it('管理員設定優先,未知值退回預設', () => {
    const v = resolveVisual({
      location: '廚房', speaker: '陳太太', ending_type: null,
      visual: { bg: 'bathroom', mood: 'evil', props: ['leak', 'ufo', 3], caption: '  ' },
    })
    expect(v.bg).toBe('bathroom')
    expect(v.mood).toBe('neutral')
    expect(v.props).toEqual(['leak'])
    expect(v.caption).toBeUndefined()
  })
})
