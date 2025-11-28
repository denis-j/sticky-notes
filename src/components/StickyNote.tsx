import React, { useState, useRef, useEffect } from 'react';
import { X, Move, Anchor, Palette } from 'lucide-react';
import { Note, NOTE_COLORS } from '../types';

interface StickyNoteProps {
  note: Note;
  onUpdate: (note: Note) => void;
  onDelete: (id: string) => void;
  // Callback für Pfeil-Ziehen
  onArrowDragStart: (e: React.MouseEvent, noteId: string) => void;
}

export const StickyNote: React.FC<StickyNoteProps> = ({ note, onUpdate, onDelete, onArrowDragStart }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [position, setPosition] = useState({ x: note.x, y: note.y });
  const dragOffset = useRef({ x: 0, y: 0 });
  const noteRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isDragging) {
      setPosition({ x: note.x, y: note.y });
    }
  }, [note.x, note.y, isDragging]);

  const handleMouseDown = (e: React.MouseEvent) => {
    // Ignoriere Klicks auf Buttons, Textarea oder Color Picker
    if (
      e.target instanceof HTMLTextAreaElement || 
      (e.target as HTMLElement).closest('button') ||
      (e.target as HTMLElement).closest('.color-picker')
    ) return;
    
    setIsDragging(true);
    dragOffset.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y
    };
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      setPosition({
        x: e.clientX - dragOffset.current.x,
        y: e.clientY - dragOffset.current.y
      });
    };

    const handleMouseUp = () => {
      if (isDragging) {
        setIsDragging(false);
        onUpdate({ ...note, x: position.x, y: position.y });
      }
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, note, onUpdate, position.x, position.y]);

  return (
    <div
      ref={noteRef}
      className="sticky-note"
      style={{
        left: position.x,
        top: position.y,
        backgroundColor: note.color,
        opacity: isDragging ? 0.9 : 1,
        boxShadow: isDragging ? '5px 10px 20px rgba(0,0,0,0.3)' : '2px 4px 10px rgba(0,0,0,0.2)',
        cursor: isDragging ? 'grabbing' : 'default'
      }}
      onMouseDown={handleMouseDown}
    >
      <div className="note-header" style={{ cursor: isDragging ? 'grabbing' : 'grab' }}>
        <div className="drag-handle">
          <Move size={14} />
        </div>
        
        <div className="actions">
          {/* Pfeil Ziehen Button */}
          <button 
            className="action-btn"
            onMouseDown={(e) => {
              e.stopPropagation(); // Verhindert Note-Drag
              onArrowDragStart(e, note.id);
            }}
            title="Pfeil ziehen"
          >
            <Anchor size={14} />
          </button>

          {/* Farben Button */}
          <div className="color-picker-container">
            <button 
              className="action-btn"
              onClick={() => setShowColorPicker(!showColorPicker)}
              title="Farbe ändern"
            >
              <Palette size={14} />
            </button>
            
            {showColorPicker && (
              <div className="color-picker">
                {NOTE_COLORS.map(color => (
                  <div
                    key={color}
                    className="color-swatch"
                    style={{ backgroundColor: color }}
                    onClick={() => {
                      onUpdate({ ...note, color });
                      setShowColorPicker(false);
                    }}
                  />
                ))}
              </div>
            )}
          </div>

          <button 
            className="action-btn delete-btn"
            onClick={() => onDelete(note.id)}
            title="Löschen"
          >
            <X size={14} />
          </button>
        </div>
      </div>
      
      <textarea
        value={note.text}
        onChange={(e) => onUpdate({ ...note, text: e.target.value })}
        placeholder="Notiz..."
        spellCheck={false}
      />
    </div>
  );
};
