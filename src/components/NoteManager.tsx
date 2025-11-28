import React, { useEffect, useState, useRef } from 'react';
import { Note } from '../types';
import { getNotes, updateNote, deleteNote, addNote, getPageKey } from '../utils/storage';
import { StickyNote } from './StickyNote';

export const NoteManager: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const lastRightClickPos = useRef({ x: 100, y: 100 });
  const currentUrlKey = useRef(getPageKey());

  // State für Pfeil-Erstellung
  const [draggingArrow, setDraggingArrow] = useState<{
    active: boolean;
    startNoteId: string | null;
    currentPos: { x: number, y: number };
  }>({ active: false, startNoteId: null, currentPos: { x: 0, y: 0 } });

  useEffect(() => {
    loadNotes();
    const urlCheckInterval = setInterval(() => {
      const newKey = getPageKey();
      if (newKey !== currentUrlKey.current) {
        currentUrlKey.current = newKey;
        loadNotes();
      }
    }, 1000);

    const handleContextMenu = (e: MouseEvent) => {
      lastRightClickPos.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('contextmenu', handleContextMenu);

    const messageListener = (request: any) => {
      if (request.action === 'CREATE_NOTE') {
        const newNote: Note = {
          id: Date.now().toString(),
          text: '',
          x: lastRightClickPos.current.x,
          y: lastRightClickPos.current.y,
          color: '#fff740',
          createdAt: Date.now(),
          targetPosition: null
        };
        addNote(newNote).then(setNotes);
      }
    };
    chrome.runtime.onMessage.addListener(messageListener);

    // Globale Listener für Pfeil-Drag
    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (draggingArrow.active) {
        setDraggingArrow(prev => ({
          ...prev,
          currentPos: { x: e.clientX, y: e.clientY }
        }));
      }
    };

    const handleGlobalMouseUp = () => {
      if (draggingArrow.active && draggingArrow.startNoteId) {
        // Pfeil fertig -> Speichern
        const updatedNote = notes.find(n => n.id === draggingArrow.startNoteId);
        if (updatedNote) {
          const newNote = {
            ...updatedNote,
            targetPosition: draggingArrow.currentPos
          };
          handleUpdate(newNote);
        }
        setDraggingArrow({ active: false, startNoteId: null, currentPos: { x: 0, y: 0 } });
      }
    };

    if (draggingArrow.active) {
      window.addEventListener('mousemove', handleGlobalMouseMove);
      window.addEventListener('mouseup', handleGlobalMouseUp);
    }

    return () => {
      clearInterval(urlCheckInterval);
      window.removeEventListener('contextmenu', handleContextMenu);
      chrome.runtime.onMessage.removeListener(messageListener);
      window.removeEventListener('mousemove', handleGlobalMouseMove);
      window.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, [draggingArrow.active, notes]); // Abhängigkeit von notes wichtig für handleGlobalMouseUp closure

  const loadNotes = async () => {
    const savedNotes = await getNotes();
    setNotes(savedNotes);
  };

  const handleUpdate = async (updatedNote: Note) => {
    setNotes(prev => prev.map(n => n.id === updatedNote.id ? updatedNote : n));
    await updateNote(updatedNote);
  };

  const handleDelete = async (id: string) => {
    const updatedNotes = await deleteNote(id);
    setNotes(updatedNotes);
  };

  // Callback wenn User auf den Anker-Button drückt
  const handleArrowDragStart = (e: React.MouseEvent, noteId: string) => {
    setDraggingArrow({
      active: true,
      startNoteId: noteId,
      currentPos: { x: e.clientX, y: e.clientY }
    });
  };

  // Berechne Startpunkt (Mitte der Notiz)
  const getNoteCenter = (note: Note) => ({
    x: note.x + 100, // Halbe Breite (200px / 2)
    y: note.y + 75   // Halbe Min-Höhe (150px / 2)
  });

  return (
    <div className="sticky-notes-container">
      {/* SVG Layer für Pfeile */}
      <svg className="arrows-layer">
        <defs>
          <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
            <polygon points="0 0, 10 3.5, 0 7" fill="#333" />
          </marker>
        </defs>
        
        {/* Bestehende Pfeile */}
        {notes.map(note => {
          if (!note.targetPosition) return null;
          const start = getNoteCenter(note);
          return (
            <line
              key={`arrow-${note.id}`}
              x1={start.x}
              y1={start.y}
              x2={note.targetPosition.x}
              y2={note.targetPosition.y}
              className="arrow-line"
            />
          );
        })}

        {/* Preview Pfeil während Dragging */}
        {draggingArrow.active && draggingArrow.startNoteId && (
          <line
            x1={getNoteCenter(notes.find(n => n.id === draggingArrow.startNoteId) || {x:0,y:0} as any).x}
            y1={getNoteCenter(notes.find(n => n.id === draggingArrow.startNoteId) || {x:0,y:0} as any).y}
            x2={draggingArrow.currentPos.x}
            y2={draggingArrow.currentPos.y}
            className="arrow-line"
            strokeDasharray="5,5" // Gestrichelt für Preview
          />
        )}
      </svg>

      {notes.map(note => (
        <StickyNote
          key={note.id}
          note={note}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
          onArrowDragStart={handleArrowDragStart}
        />
      ))}
    </div>
  );
};
