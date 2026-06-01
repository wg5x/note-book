"use client"

import { useEffect, useMemo, useState } from "react"
import { NotebookPen } from "lucide-react"
import { useNotes } from "@/hooks/use-notes"
import { deriveTitle, type Note } from "@/lib/notes"
import { cn } from "@/lib/utils"
import { NoteList } from "./note-list"
import { NoteEditor } from "./note-editor"

export function NotebookApp() {
  const { notes, loaded, addNote, updateNote, deleteNote, togglePin } = useNotes()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [query, setQuery] = useState("")
  const [activeTags, setActiveTags] = useState<string[]>([])
  const [showEditorOnMobile, setShowEditorOnMobile] = useState(false)

  // 所有标签（去重）
  const allTags = useMemo(() => {
    const set = new Set<string>()
    notes.forEach((n) => n.tags.forEach((t) => set.add(t)))
    return Array.from(set).sort()
  }, [notes])

  // 过滤后的笔记
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return notes.filter((n) => {
      if (activeTags.length > 0 && !activeTags.every((t) => n.tags.includes(t)))
        return false
      if (!q) return true
      return (
        deriveTitle(n).toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.tags.some((t) => t.toLowerCase().includes(q))
      )
    })
  }, [notes, query, activeTags])

  const sorted = useMemo(
    () => [...filtered].sort((a, b) => b.updatedAt - a.updatedAt),
    [filtered],
  )
  const pinnedNotes = useMemo(() => sorted.filter((n) => n.pinned), [sorted])
  const unpinnedNotes = useMemo(() => sorted.filter((n) => !n.pinned), [sorted])

  const selectedNote: Note | undefined = notes.find((n) => n.id === selectedId)

  // 默认选中第一条
  useEffect(() => {
    if (!loaded) return
    if (selectedId && notes.some((n) => n.id === selectedId)) return
    setSelectedId(sorted[0]?.id ?? null)
  }, [loaded, notes, selectedId, sorted])

  function handleNew() {
    const id = addNote()
    setSelectedId(id)
    setQuery("")
    setActiveTags([])
    setShowEditorOnMobile(true)
  }

  function handleSelect(id: string) {
    setSelectedId(id)
    setShowEditorOnMobile(true)
  }

  function handleToggleTag(tag: string) {
    setActiveTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    )
  }

  function handleDelete() {
    if (!selectedNote) return
    deleteNote(selectedNote.id)
    setShowEditorOnMobile(false)
  }

  return (
    <main className="flex h-dvh overflow-hidden bg-background">
      {/* 侧栏 / 列表 */}
      <aside
        className={cn(
          "w-full shrink-0 border-r border-border md:w-80 lg:w-96",
          showEditorOnMobile ? "hidden md:block" : "block",
        )}
      >
        <NoteList
          notes={unpinnedNotes}
          pinnedNotes={pinnedNotes}
          allTags={allTags}
          activeTags={activeTags}
          query={query}
          selectedId={selectedId}
          totalCount={notes.length}
          onQueryChange={setQuery}
          onToggleTag={handleToggleTag}
          onSelect={handleSelect}
          onNew={handleNew}
        />
      </aside>

      {/* 编辑器 */}
      <section
        className={cn(
          "min-w-0 flex-1",
          showEditorOnMobile ? "block" : "hidden md:block",
        )}
      >
        {selectedNote ? (
          <NoteEditor
            note={selectedNote}
            onChange={(patch) => updateNote(selectedNote.id, patch)}
            onDelete={handleDelete}
            onTogglePin={() => togglePin(selectedNote.id)}
            onBack={() => setShowEditorOnMobile(false)}
          />
        ) : (
          <EmptyState onNew={handleNew} />
        )}
      </section>
    </main>
  )
}

function EmptyState({ onNew }: { onNew: () => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
        <NotebookPen className="size-7" />
      </div>
      <div className="space-y-1">
        <h2 className="text-lg font-semibold">随时记录你的工作</h2>
        <p className="max-w-sm text-pretty text-sm leading-relaxed text-muted-foreground">
          选择左侧的一条笔记开始查看，或新建一条。支持 Markdown、标签分类、置顶与全文检索。
        </p>
      </div>
      <button
        onClick={onNew}
        className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        新建笔记
      </button>
    </div>
  )
}
