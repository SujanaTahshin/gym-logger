'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Template, TemplateEntry, Movement } from '@/lib/firestore';
import { useToast } from '@/contexts/ToastContext';
import { Trash2, Copy, GripVertical, Plus } from 'lucide-react';

interface TemplateEditorProps {
  template: Template;
  movements: Movement[];
  unit: 'kg' | 'lbs';
  onSave: (template: Template) => void;
  onCancel: () => void;
}

export function TemplateEditor({ template, movements, unit, onSave, onCancel }: TemplateEditorProps) {
  const [name, setName] = useState(template.name);
  const [entries, setEntries] = useState<TemplateEntry[]>(template.entries);
  const { showToast } = useToast();
  
  const [search, setSearch] = useState('');
  const [suggestions, setSuggestions] = useState<Movement[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearch(val);
    if (val.length > 0) {
      setSuggestions(movements.filter(m => m.name.toLowerCase().includes(val.toLowerCase())).slice(0, 8));
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  };

  const addMovement = (mName: string) => {
    setEntries([...entries, { movementName: mName, reps: 10, weight: 0, unit }]);
    setSearch('');
    setShowSuggestions(false);
  };

  const updateEntry = (index: number, updates: Partial<TemplateEntry>) => {
    const newEntries = [...entries];
    newEntries[index] = { ...newEntries[index], ...updates };
    setEntries(newEntries);
  };

  const deleteEntry = (index: number) => {
    const deleted = entries[index];
    const newEntries = entries.filter((_, i) => i !== index);
    setEntries(newEntries);

    showToast(`Removed ${deleted.movementName}`, 'undo', () => {
      const restored = [...newEntries];
      restored.splice(index, 0, deleted);
      setEntries(restored);
    });
  };

  const duplicateEntry = (index: number) => {
    const newEntries = [...entries];
    newEntries.splice(index + 1, 0, { ...entries[index] });
    setEntries(newEntries);
  };

  const handleSave = () => {
    if (!name.trim()) {
      showToast('Template name is required', 'undo');
      return;
    }
    onSave({ ...template, name, entries });
  };

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button onClick={onCancel} className="text-text-secondary hover:text-text-primary font-medium">
          Cancel
        </button>
        <h2 className="text-lg font-bold">Edit Template</h2>
        <button onClick={handleSave} className="text-accent hover:text-accent-hover font-bold">
          Save
        </button>
      </div>

      {/* Name Input */}
      <div>
        <label className="text-sm font-medium text-text-secondary block mb-1">Template Name</label>
        <input 
          type="text" 
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full bg-bg-secondary border border-border rounded-xl px-4 py-3 text-text-primary focus:border-accent focus:ring-1 focus:ring-accent outline-none"
        />
      </div>

      {/* Movement Search */}
      <div className="relative z-10" ref={searchRef}>
        <label className="text-sm font-medium text-text-secondary block mb-1">Add Movement</label>
        <input
          type="text"
          value={search}
          onChange={handleSearchChange}
          onFocus={() => search && setShowSuggestions(true)}
          placeholder="Search movements..."
          className="w-full bg-bg-secondary border border-border rounded-xl px-4 py-3 text-text-primary focus:border-accent focus:ring-1 focus:ring-accent outline-none"
        />
        {showSuggestions && suggestions.length > 0 && (
          <ul className="absolute mt-1 w-full bg-bg-secondary border border-border rounded-xl shadow-card-lg overflow-auto max-h-60">
            {suggestions.map(m => (
              <li 
                key={m.id || m.name}
                onClick={() => addMovement(m.name)}
                className="px-4 py-3 cursor-pointer hover:bg-bg-tertiary flex justify-between items-center"
              >
                <span className="font-medium">{m.name}</span>
                <Plus size={16} className="text-text-tertiary" />
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Entries List */}
      <div className="flex flex-col gap-3">
        {entries.map((entry, index) => (
          <div key={index} className="bg-bg-secondary border border-border rounded-xl p-4 flex flex-col gap-3 shadow-sm relative group">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <GripVertical size={16} className="text-text-tertiary cursor-grab active:cursor-grabbing" />
                <span className="font-bold">{entry.movementName}</span>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => duplicateEntry(index)} className="p-1.5 text-text-tertiary hover:bg-bg-accent rounded-md">
                  <Copy size={16} />
                </button>
                <button onClick={() => deleteEntry(index)} className="p-1.5 text-text-tertiary hover:bg-danger/10 hover:text-danger rounded-md">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            
            <div className="flex gap-4 ml-6">
              <div className="flex-1">
                <label className="text-xs text-text-secondary block mb-1">Weight ({unit})</label>
                <input 
                  type="number"
                  value={entry.weight}
                  onChange={(e) => updateEntry(index, { weight: Number(e.target.value) || 0 })}
                  className="w-full bg-bg-primary border border-border rounded-lg px-3 py-2 outline-none focus:border-accent"
                />
              </div>
              <div className="flex-1">
                <label className="text-xs text-text-secondary block mb-1">Reps</label>
                <input 
                  type="number"
                  value={entry.reps}
                  onChange={(e) => updateEntry(index, { reps: Number(e.target.value) || 0 })}
                  className="w-full bg-bg-primary border border-border rounded-lg px-3 py-2 outline-none focus:border-accent"
                />
              </div>
            </div>
          </div>
        ))}
        {entries.length === 0 && (
          <div className="text-center py-8 text-text-tertiary bg-bg-secondary border border-dashed border-border rounded-xl">
            No movements added yet.
          </div>
        )}
      </div>
    </div>
  );
}
