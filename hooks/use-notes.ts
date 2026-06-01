"use client"

import { useCallback, useEffect, useState } from "react"
import { type Note, createNote, loadNotes, saveNotes } from "@/lib/notes"

export function useNotes() {
  const [notes, setNotes] = useState<Note[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setNotes(loadNotes())
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (loaded) saveNotes(notes)
  }, [notes, loaded])

  const addNote = useCallback(() => {
    const note = createNote()
    setNotes((prev) => [note, ...prev])
    return note.id
  }, [])

  const updateNote = useCallback((id: string, patch: Partial<Note>) => {
    setNotes((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, ...patch, updatedAt: Date.now() } : n,
      ),
    )
  }, [])

  const deleteNote = useCallback((id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id))
  }, [])

  const togglePin = useCallback((id: string) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n)),
    )
  }, [])

  return { notes, loaded, addNote, updateNote, deleteNote, togglePin }
}
