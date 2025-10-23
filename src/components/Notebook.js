import React, { useState, useEffect } from 'react';

const Notebook = () => {
  const [notes, setNotes] = useState([]);
  const [currentNoteId, setCurrentNoteId] = useState(null);
  const [noteContent, setNoteContent] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  
  useEffect(() => {
    const savedNotes = localStorage.getItem('notebook-notes');
    if (savedNotes) {
      const parsedNotes = JSON.parse(savedNotes);
      setNotes(parsedNotes);

      if (parsedNotes.length > 0) {
        setCurrentNoteId(parsedNotes[0].id);
        setNoteContent(parsedNotes[0].content);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('notebook-notes', JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    if (currentNoteId) {
      const currentNote = notes.find(note => note.id === currentNoteId);
      if (currentNote) {
        setNoteContent(currentNote.content);
      }
    } else {
      setNoteContent('');
    }
  }, [currentNoteId, notes]);
  
  const createNewNote = () => {
    const newNote = {
      id: Date.now(),
      title: 'Новая заметка',
      content: ''
    };
    
    setNotes([newNote, ...notes]);
    setCurrentNoteId(newNote.id);
    setNoteContent('');
  };

  const saveCurrentNote = () => {
    if (!currentNoteId) return;
    
    const updatedNotes = notes.map(note => {
      if (note.id === currentNoteId) {
        const title = noteContent.trim() 
          ? noteContent.substring(0, 30) + (noteContent.length > 30 ? '...' : '')
          : 'Новая заметка';
          
        return {
          ...note,
          title,
          content: noteContent
        };
      }
      return note;
    });
    
    setNotes(updatedNotes);
  };
  
  const deleteNote = (id, e) => {
    e.stopPropagation(); 
    
    const updatedNotes = notes.filter(note => note.id !== id);
    setNotes(updatedNotes);
    
    if (id === currentNoteId) {
      setCurrentNoteId(updatedNotes.length > 0 ? updatedNotes[0].id : null);
    }
  };
  
  const selectNote = (id) => {
    saveCurrentNote();
    setCurrentNoteId(id);
  };
  
  const filteredNotes = notes.filter(note => 
    note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    note.content.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  return (
    <div className="notebook">
      <div className="sidebar">
        <div className="sidebar-header">
          <h2>Мои заметки</h2>
          <button className="new-note-btn" onClick={createNewNote}>
            + Новая заметка
          </button>
        </div>
        
        <div className="search-box">
          <input
            type="text"
            placeholder="Поиск заметок..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="notes-list">
          {filteredNotes.length > 0 ? (
            filteredNotes.map(note => (
              <div
                key={note.id}
                className={`note-item ${note.id === currentNoteId ? 'active' : ''}`}
                onClick={() => selectNote(note.id)}
              >
                <div className="note-title">{note.title}</div>
                <button 
                  className="delete-btn"
                  onClick={(e) => deleteNote(note.id, e)}
                >
                  ×
                </button>
              </div>
            ))
          ) : (
            <div className="no-notes">
              {searchTerm ? 'Заметки не найдены' : 'Заметок пока нет'}
            </div>
          )}
        </div>
      </div>

      <div className="editor">
        {currentNoteId ? (
          <>
            <textarea
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="Введите текст..."
              onBlur={saveCurrentNote}
            />
            <div className="editor-actions">
              <button onClick={saveCurrentNote}>Сохранить</button>
            </div>
          </>
        ) : (
          <div className="no-note-selected">
            <p>Выберите заметку из списка или создайте новую</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Notebook;