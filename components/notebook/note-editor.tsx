"use client"

import { useEffect, useRef, useState } from "react"
import {
  ArrowLeft,
  Eye,
  Pencil,
  Pin,
  PinOff,
  Tag as TagIcon,
  Trash2,
  X,
} from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { type Note, formatDate, formatTime } from "@/lib/notes"
import { MarkdownView } from "./markdown-view"

interface NoteEditorProps {
  note: Note
  onChange: (patch: Partial<Note>) => void
  onDelete: () => void
  onTogglePin: () => void
  onBack: () => void
}

export function NoteEditor({
  note,
  onChange,
  onDelete,
  onTogglePin,
  onBack,
}: NoteEditorProps) {
  const [mode, setMode] = useState<"edit" | "preview">("edit")
  const [tagInput, setTagInput] = useState("")
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // 切换笔记时回到编辑模式
  useEffect(() => {
    setMode("edit")
    setTagInput("")
  }, [note.id])

  function addTag() {
    const value = tagInput.trim()
    if (!value) return
    if (note.tags.includes(value)) {
      setTagInput("")
      return
    }
    onChange({ tags: [...note.tags, value] })
    setTagInput("")
  }

  function removeTag(tag: string) {
    onChange({ tags: note.tags.filter((t) => t !== tag) })
  }

  return (
    <div className="flex h-full flex-col bg-background">
      {/* 顶部工具栏 */}
      <header className="flex items-center gap-1 border-b border-border px-3 py-2.5 sm:px-5">
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={onBack}
          aria-label="返回列表"
        >
          <ArrowLeft className="size-5" />
        </Button>

        <div className="min-w-0 flex-1 text-xs text-muted-foreground">
          <span className="hidden sm:inline">创建于 {formatDate(note.createdAt)} · </span>
          更新于 {formatDate(note.updatedAt)} {formatTime(note.updatedAt)}
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setMode(mode === "edit" ? "preview" : "edit")}
          >
            {mode === "edit" ? (
              <>
                <Eye className="size-4" /> 预览
              </>
            ) : (
              <>
                <Pencil className="size-4" /> 编辑
              </>
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={onTogglePin}
            aria-label={note.pinned ? "取消置顶" : "置顶"}
            className={cn(note.pinned && "text-primary")}
          >
            {note.pinned ? <PinOff className="size-4" /> : <Pin className="size-4" />}
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label="删除笔记"
                className="text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="size-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>删除这条笔记？</AlertDialogTitle>
                <AlertDialogDescription>
                  此操作无法撤销，笔记将被永久删除。
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>取消</AlertDialogCancel>
                <AlertDialogAction
                  onClick={onDelete}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  删除
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </header>

      {/* 正文区域 */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-3xl px-4 py-5 sm:px-8 sm:py-8">
          <Input
            value={note.title}
            onChange={(e) => onChange({ title: e.target.value })}
            placeholder="标题"
            className="mb-4 h-auto border-0 bg-transparent px-0 text-2xl font-semibold tracking-tight shadow-none focus-visible:ring-0 md:text-3xl"
          />

          {/* 标签 */}
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <TagIcon className="size-4 text-muted-foreground" />
            {note.tags.map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="gap-1 pr-1 font-normal"
              >
                {tag}
                <button
                  onClick={() => removeTag(tag)}
                  className="rounded-full p-0.5 hover:bg-foreground/10"
                  aria-label={`移除标签 ${tag}`}
                >
                  <X className="size-3" />
                </button>
              </Badge>
            ))}
            <input
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === ",") {
                  e.preventDefault()
                  addTag()
                }
              }}
              onBlur={addTag}
              placeholder="添加标签…"
              className="min-w-24 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>

          {mode === "edit" ? (
            <Textarea
              ref={textareaRef}
              value={note.content}
              onChange={(e) => onChange({ content: e.target.value })}
              placeholder="开始记录… 支持 Markdown 格式（# 标题、**加粗**、- 列表、> 引用）"
              className="min-h-[55vh] resize-none border-0 bg-transparent px-0 font-mono text-sm leading-relaxed shadow-none focus-visible:ring-0"
            />
          ) : (
            <div className="min-h-[55vh]">
              <MarkdownView content={note.content} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
