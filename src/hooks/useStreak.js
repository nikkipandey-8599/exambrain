import { useState, useEffect } from 'react'

const KEY_STREAK = 'exambrain-streak'
const KEY_LAST = 'exambrain-last-study'
const KEY_HEATMAP = 'exambrain-heatmap'
const KEY_BADGES = 'exambrain-badges'

export function localDateKey(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-')
}
export function studyKey(userId, key) { return key + ':' + userId }
export function useStreak(userId) {
  const key = name => studyKey(userId, name)
  const read = (name, fallback) => userId ? localStorage.getItem(key(name)) || fallback : fallback
  const write = (name, value) => { if (userId) localStorage.setItem(key(name), value) }
  const readJSON = (name, fallback) => { try { return JSON.parse(read(name, JSON.stringify(fallback))) } catch { return fallback } }

  const [streak, setStreak] = useState(0)
  const [heatmap, setHeatmap] = useState({})
  const [badges, setBadges] = useState([])
  const [newBadge, setNewBadge] = useState(null)

  useEffect(() => {
    setStreak(0); setNewBadge(null)
    const s = parseInt(read(KEY_STREAK, '') || '0')
    const last = read(KEY_LAST, '')
    const h = readJSON(KEY_HEATMAP, {})
    const b = readJSON(KEY_BADGES, [])
    
    // Check if streak should reset
    if (last) {
      const today = localDateKey()
      if (last !== today && last !== getPrevDay(today)) {
        write(KEY_STREAK, '0')
        setStreak(0)
      } else {
        setStreak(s)
      }
    }
    setHeatmap(h)
    setBadges(b)
  }, [userId])

  function recordStudy(sessions, score) {
    if (!userId) return 0
    const today = localDateKey()
    const last = read(KEY_LAST, '')
    const lastDate = last || null
    
    // Update heatmap
    const h = JSON.parse(read(KEY_HEATMAP, '') || '{}')
    h[today] = (h[today] || 0) + 1
    write(KEY_HEATMAP, JSON.stringify(h))
    setHeatmap({...h})

    // Update streak
    let currentStreak = parseInt(read(KEY_STREAK, '') || '0')
    if (lastDate !== today) {
      currentStreak = lastDate === getPrevDay(today) ? currentStreak + 1 : 1
      write(KEY_STREAK, String(currentStreak))
      write(KEY_LAST, today)
      setStreak(currentStreak)
    }

    // Check badges
    const existingBadges = JSON.parse(read(KEY_BADGES, '') || '[]')
    const newBadges = []
    const allSessions = parseInt(read('exambrain-total-sessions', '') || '0') + 1
    write('exambrain-total-sessions', String(allSessions))

    const badgeChecks = [
      { id: 'first', label: 'First Session!', emoji: '🎯', check: allSessions === 1 },
      { id: 'streak3', label: '3 Day Streak', emoji: '🔥', check: currentStreak === 3 },
      { id: 'streak7', label: '7 Day Streak', emoji: '⚡', check: currentStreak === 7 },
      { id: 'perfect', label: 'Perfect Score', emoji: '🏆', check: score === 100 },
      { id: 'sessions10', label: '10 Sessions', emoji: '📚', check: allSessions === 10 },
      { id: 'sessions25', label: '25 Sessions', emoji: '🎓', check: allSessions === 25 },
    ]

    badgeChecks.forEach(b => {
      if (b.check && !existingBadges.includes(b.id)) {
        newBadges.push(b)
        existingBadges.push(b.id)
      }
    })

    if (newBadges.length > 0) {
      write(KEY_BADGES, JSON.stringify(existingBadges))
      setBadges(existingBadges)
      setNewBadge(newBadges[0])
      setTimeout(() => setNewBadge(null), 4000)
    }

    return currentStreak
  }

  function getPrevDay(dateStr) {
    const [y,m,day] = dateStr.split('-').map(Number)
    return localDateKey(new Date(y,m-1,day-1))
  }

  return { streak, heatmap, badges, newBadge, recordStudy }
}
