import { openDB } from 'idb'
import { DB_NAME, DB_VERSION } from '../utils/constants'

const databases = new Map()

function getDB(userId) {
  if (typeof userId !== 'string' || !userId.trim()) throw new Error('Sign in to access study data')
  if (!databases.has(userId)) {
    const promise = openDB(`${DB_NAME}:${userId}`, DB_VERSION, {
      upgrade(db) {
        const sessions = db.createObjectStore('sessions', { keyPath: 'id', autoIncrement: true })
        sessions.createIndex('by-topic', 'topic')
        sessions.createIndex('by-date', 'createdAt')
        const notes = db.createObjectStore('notes', { keyPath: 'id', autoIncrement: true })
        notes.createIndex('by-session', 'sessionId')
        const results = db.createObjectStore('results', { keyPath: 'id', autoIncrement: true })
        results.createIndex('by-session', 'sessionId')
      }
    })
    databases.set(userId, promise)
    promise.catch(() => databases.delete(userId))
  }
  return databases.get(userId)
}

export async function saveSession(userId, data) {
  const db = await getDB(userId)
  return db.add('sessions', { ...data, id: crypto.randomUUID(), createdAt: new Date().toISOString() })
}
export async function updateSession(userId, id, data) {
  const db = await getDB(userId)
  const existing = await db.get('sessions', id)
  if (!existing) return
  return db.put('sessions', { ...existing, ...data })
}
export async function deleteSession(userId, id) {
  const db = await getDB(userId)
  const tx = db.transaction(['sessions','notes','results'], 'readwrite')
  for (const store of ['notes','results']) {
    const keys = await tx.objectStore(store).index('by-session').getAllKeys(id)
    for (const key of keys) await tx.objectStore(store).delete(key)
  }
  await tx.objectStore('sessions').delete(id)
  await tx.done
}
export async function getAllSessions(userId) {
  const db = await getDB(userId)
  const all = await db.getAllFromIndex('sessions', 'by-date')
  return all.reverse()
}
export async function saveNote(userId, sessionId, text) {
  const db = await getDB(userId)
  return db.add('notes', { sessionId, text, createdAt: new Date().toISOString() })
}
export async function getLatestNote(userId) {
  const db = await getDB(userId)
  const all = await db.getAll('notes')
  return all[all.length - 1] || null
}
export async function saveResults(userId, sessionId, answers) {
  const db = await getDB(userId)
  return db.add('results', { sessionId, answers, createdAt: new Date().toISOString() })
}
export async function getResultsBySession(userId, sessionId) {
  const db = await getDB(userId)
  return db.getAllFromIndex('results', 'by-session', sessionId)
}
export async function getWeakTopics(userId) {
  const db = await getDB(userId)
  const all = await db.getAll('results')
  const map = Object.create(null)
  all.forEach(r => {
    ;(r.answers || []).forEach(a => {
      const t = a.subtopic || 'General'
      if (!map[t]) map[t] = { correct: 0, total: 0 }
      map[t].total++
      if (a.isCorrect) map[t].correct++
    })
  })
  return Object.entries(map)
    .map(([topic, v]) => ({ topic, pct: Math.round((v.correct / v.total) * 100), ...v }))
    .sort((a, b) => a.pct - b.pct)
}
export async function clearAllData(userId) {
  const db = await getDB(userId)
  const tx = db.transaction(['sessions','notes','results'], 'readwrite')
  for (const store of ['sessions','notes','results']) await tx.objectStore(store).clear()
  await tx.done
}

 // Recover only rows obtained from the signed-in user's RLS-protected cloud account.
export async function restoreCloudHistory(userId, sessions, results) {
  const db = await getDB(userId)
  const tx = db.transaction(['sessions', 'results'], 'readwrite')
  let restored = 0
  for (const row of sessions) {
    if (row.user_id !== userId || !row.local_id || !row.created_at) continue
    const id = String(row.local_id)
    if (await tx.objectStore('sessions').get(id)) continue
    const examContent = row.exam_content
    await tx.objectStore('sessions').add({
      id, topic: row.topic, summary: row.summary, notes: row.notes,
      examContent, createdAt: row.created_at,
      mcqCount: examContent?.quiz?.length, cardCount: examContent?.flashcards?.length
    })
    const result = results.find(r => r.user_id === userId && String(r.session_local_id) === id)
    if (Array.isArray(result?.answers)) {
      await tx.objectStore('results').add({sessionId:id, answers:result.answers, createdAt:result.created_at || row.created_at})
    }
    restored++
  }
  await tx.done
  return restored
}
