export interface Note {
  id: string
  title: string
  content: string
  tags: string[]
  pinned: boolean
  createdAt: number
  updatedAt: number
}

const STORAGE_KEY = "v0-notebook-notes"

export function loadNotes(): Note[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as Note[]
    if (!Array.isArray(parsed)) return []
    return parsed
  } catch {
    return []
  }
}

export function saveNotes(notes: Note[]) {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notes))
  } catch {
    // ignore quota errors
  }
}

export function createNote(): Note {
  const now = Date.now()
  return {
    id: crypto.randomUUID(),
    title: "",
    content: "",
    tags: [],
    pinned: false,
    createdAt: now,
    updatedAt: now,
  }
}

/** 从内容首行推断标题 */
export function deriveTitle(note: Note): string {
  if (note.title.trim()) return note.title.trim()
  const firstLine = note.content
    .split("\n")
    .map((l) => l.replace(/^#+\s*/, "").trim())
    .find((l) => l.length > 0)
  return firstLine || "无标题笔记"
}

/** 内容预览（去除 markdown 符号） */
export function previewText(content: string): string {
  return content
    .replace(/^#+\s*/gm, "")
    .replace(/[*_`>#-]/g, "")
    .replace(/\n+/g, " ")
    .trim()
}

export function formatDate(ts: number): string {
  const d = new Date(ts)
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(
    d.getDate(),
  ).padStart(2, "0")}`
}

export function formatTime(ts: number): string {
  const d = new Date(ts)
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`
}

/** 相对时间描述 */
export function relativeTime(ts: number): string {
  const diff = Date.now() - ts
  const min = Math.floor(diff / 60000)
  if (min < 1) return "刚刚"
  if (min < 60) return `${min} 分钟前`
  const hour = Math.floor(min / 60)
  if (hour < 24) return `${hour} 小时前`
  const day = Math.floor(hour / 24)
  if (day < 30) return `${day} 天前`
  return formatDate(ts)
}

export type ArchiveGroup = {
  key: string
  label: string
  notes: Note[]
}

/** 按年月归档分组（已按更新时间倒序） */
export function groupByMonth(notes: Note[]): ArchiveGroup[] {
  const map = new Map<string, Note[]>()
  for (const note of notes) {
    const d = new Date(note.updatedAt)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
    if (!map.has(key)) map.set(key, [])
    map.get(key)!.push(note)
  }
  return Array.from(map.entries())
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([key, list]) => {
      const [y, m] = key.split("-")
      return {
        key,
        label: `${y} 年 ${Number(m)} 月`,
        notes: list,
      }
    })
}
