"use client"

import { NotebookPen, Pin, Plus, Search, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import {
  type Note,
  deriveTitle,
  groupByMonth,
  previewText,
  relativeTime,
} from "@/lib/notes"

interface NoteListProps {
  notes: Note[]
  pinnedNotes: Note[]
  allTags: string[]
  activeTags: string[]
  query: string
  selectedId: string | null
  totalCount: number
  onQueryChange: (q: string) => void
  onToggleTag: (tag: string) => void
  onSelect: (id: string) => void
  onNew: () => void
}

export function NoteList({
  notes,
  pinnedNotes,
  allTags,
  activeTags,
  query,
  selectedId,
  totalCount,
  onQueryChange,
  onToggleTag,
  onSelect,
  onNew,
}: NoteListProps) {
  const groups = groupByMonth(notes)
  const hasResults = pinnedNotes.length > 0 || notes.length > 0

  return (
    <div className="flex h-full flex-col bg-sidebar">
      {/* 头部 */}
      <div className="flex items-center justify-between gap-2 px-4 pb-3 pt-4">
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <NotebookPen className="size-4" />
          </div>
          <div>
            <h1 className="text-sm font-semibold leading-tight">工作随记</h1>
            <p className="text-xs text-muted-foreground">{totalCount} 条笔记</p>
          </div>
        </div>
        <Button size="sm" onClick={onNew} className="gap-1">
          <Plus className="size-4" /> 新建
        </Button>
      </div>

      {/* 搜索 */}
      <div className="px-4 pb-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="搜索标题、内容或标签…"
            className="h-9 w-full rounded-lg border border-border bg-background pl-9 pr-8 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
          />
          {query && (
            <button
              onClick={() => onQueryChange("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-muted-foreground hover:bg-muted"
              aria-label="清除搜索"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      </div>

      {/* 标签筛选 */}
      {allTags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 px-4 pb-3">
          {allTags.map((tag) => {
            const active = activeTags.includes(tag)
            return (
              <button key={tag} onClick={() => onToggleTag(tag)}>
                <Badge
                  variant={active ? "default" : "outline"}
                  className="cursor-pointer font-normal"
                >
                  {tag}
                </Badge>
              </button>
            )
          })}
        </div>
      )}

      {/* 列表 */}
      <div className="flex-1 overflow-y-auto px-2 pb-4">
        {!hasResults && (
          <div className="px-4 py-12 text-center text-sm text-muted-foreground">
            {totalCount === 0 ? "还没有笔记，点击「新建」开始记录。" : "没有匹配的笔记。"}
          </div>
        )}

        {pinnedNotes.length > 0 && (
          <Section label="置顶">
            {pinnedNotes.map((note) => (
              <NoteItem
                key={note.id}
                note={note}
                selected={note.id === selectedId}
                onSelect={() => onSelect(note.id)}
              />
            ))}
          </Section>
        )}

        {groups.map((group) => (
          <Section key={group.key} label={group.label}>
            {group.notes.map((note) => (
              <NoteItem
                key={note.id}
                note={note}
                selected={note.id === selectedId}
                onSelect={() => onSelect(note.id)}
              />
            ))}
          </Section>
        ))}
      </div>
    </div>
  )
}

function Section({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="mb-2">
      <p className="px-3 py-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <div className="space-y-0.5">{children}</div>
    </div>
  )
}

function NoteItem({
  note,
  selected,
  onSelect,
}: {
  note: Note
  selected: boolean
  onSelect: () => void
}) {
  const preview = previewText(note.content)
  return (
    <button
      onClick={onSelect}
      className={cn(
        "w-full rounded-lg px-3 py-2.5 text-left transition-colors",
        selected ? "bg-accent" : "hover:bg-muted",
      )}
    >
      <div className="flex items-start gap-1.5">
        <span
          className={cn(
            "flex-1 truncate text-sm font-medium",
            selected ? "text-accent-foreground" : "text-foreground",
          )}
        >
          {deriveTitle(note)}
        </span>
        {note.pinned && <Pin className="mt-0.5 size-3 shrink-0 text-primary" />}
      </div>
      <p className="mt-0.5 truncate text-xs text-muted-foreground">
        {preview || "无内容"}
      </p>
      <div className="mt-1.5 flex items-center gap-1.5">
        <span className="text-[11px] text-muted-foreground">
          {relativeTime(note.updatedAt)}
        </span>
        {note.tags.slice(0, 2).map((tag) => (
          <span
            key={tag}
            className="rounded bg-secondary px-1.5 py-0.5 text-[10px] text-secondary-foreground"
          >
            {tag}
          </span>
        ))}
      </div>
    </button>
  )
}
