// Only one active postcard and the latest reply. Keep tiny, validated JPEGs
// here rather than putting full-size screenshots into the town save.
const phases = ['blank', 'exposed', 'printed', 'sent', 'replied']
export const photoWeather = ['晴天', '小雨', '雷雨', '雨后']
export const photoSpots = [
  ['灯塔脚下', '白沙滩', '海边道口'],
  ['花田小径', '风车丘', '稻荷鸟居'],
]
export function cleanPostcard(card) {
  if (!card || !phases.includes(card.phase)) return null
  if (card.phase === 'blank') return { phase: 'blank' }
  const { phase, line, spot, minute, weather, image } = card
  if (
    ![3, 4].includes(line) ||
    !Number.isInteger(spot) ||
    !photoSpots[line - 3][spot] ||
    !Number.isInteger(minute) ||
    minute < 0 ||
    minute > 1439 ||
    !Number.isInteger(weather) ||
    !photoWeather[weather]
  )
    return null
  const thumbnail =
    typeof image === 'string' &&
    image.length < 98000 &&
    /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(image)
      ? image
      : ''
  return { phase, line, spot, minute, weather, image: thumbnail }
}
export function takeCard(pocket) {
  if (pocket.postcard && pocket.postcard.phase !== 'replied') return false
  if (pocket.postcard) pocket.lastPostcard = pocket.postcard
  pocket.postcard = { phase: 'blank' }
  return true
}
export function exposeCard(pocket, card) {
  if (!['blank', 'exposed'].includes(pocket.postcard?.phase)) return false
  const next = cleanPostcard({ ...card, phase: 'exposed' })
  if (!next) return false
  pocket.postcard = next
  return true
}
export function moveCard(pocket, from, to) {
  const current = phases.indexOf(from)
  if (current < 1 || phases[current + 1] !== to || pocket.postcard?.phase !== from) return false
  pocket.postcard.phase = to
  return true
}
export function replyText(card) {
  if (card.weather === 1 || card.weather === 2)
    return card.line === 3
      ? '没想到雨里的海也这么亮。下次晴天来，我们再看一次。'
      : '雨声一定很近吧？隔着信纸，好像也能听见水田。'
  if (card.weather === 3) return '雨停后那一小会儿最难遇见。谢谢你替我留住了它。'
  if (card.minute >= 1020)
    return card.line === 3
      ? '原来灯还没亮的时候，海上已经有一条金色的路了。'
      : '我们只在傍晚收起风筝，田里的光却还舍不得走。'
  return card.line === 3
    ? '我把你的海贴在柜台后面了。等不忙的时候，我也去坐那班车。'
    : '远远看见稻穗原，才想起风是可以被拍下来的。'
}
