import { Note } from '../types';

// Generiert einen Key basierend auf der aktuellen URL
export const getPageKey = (): string => {
  // Entferne Protokoll, Query-Params und Hash. 
  // Normalisiere Trailing Slashes (z.B. /about/ -> /about)
  const path = window.location.pathname.replace(/\/$/, '');
  return window.location.hostname + path;
};

export const getNotes = async (): Promise<Note[]> => {
  const key = getPageKey();
  return new Promise((resolve) => {
    chrome.storage.local.get([key], (result) => {
      resolve(result[key] || []);
    });
  });
};

export const saveNotes = async (notes: Note[]): Promise<void> => {
  const key = getPageKey();
  return new Promise((resolve) => {
    chrome.storage.local.set({ [key]: notes }, () => {
      resolve();
    });
  });
};

export const addNote = async (note: Note): Promise<Note[]> => {
  const currentNotes = await getNotes();
  const newNotes = [...currentNotes, note];
  await saveNotes(newNotes);
  return newNotes;
};

export const updateNote = async (updatedNote: Note): Promise<Note[]> => {
  const currentNotes = await getNotes();
  const newNotes = currentNotes.map(n => n.id === updatedNote.id ? updatedNote : n);
  await saveNotes(newNotes);
  return newNotes;
};

export const deleteNote = async (noteId: string): Promise<Note[]> => {
  const currentNotes = await getNotes();
  const newNotes = currentNotes.filter(n => n.id !== noteId);
  await saveNotes(newNotes);
  return newNotes;
};
