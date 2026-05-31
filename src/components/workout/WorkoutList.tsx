'use client';

import React, { useState, useRef, useEffect } from 'react';
import { WorkoutEntry } from '@/lib/firestore';
import { Trash2, Copy, Pencil } from 'lucide-react';
import { StaggeredList } from '@/components/StaggeredList';

interface WorkoutListProps {
  entries: WorkoutEntry[];
  onEditEntry: (id: string, updates: Partial<WorkoutEntry>) => void;
  onDuplicateEntry: (id: string) => void;
  onDeleteEntry: (id: string) => void;
  onDeleteMovement: (movementName: string) => void;
  unit: 'kg' | 'lbs';
}

function InlineInput({ value, type, onSave }: { value: number | string, type: 'number' | 'text', onSave: (v: string) => void }) {
  const [isEditing, setIsEditing] = useState(false);
  const [currentVal, setCurrentVal] = useState(value.toString());
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleSave = () => {
    setIsEditing(false);
    if (currentVal !== value.toString()) {
      onSave(currentVal);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      setCurrentVal(value.toString());
      setIsEditing(false);
    }
  };

  if (isEditing) {
    return (
      <input
        ref={inputRef}
        type={type}
        step={type === 'number' ? 'any' : undefined}
        value={currentVal}
        onChange={(e) => setCurrentVal(e.target.value)}
        onBlur={handleSave}
        onKeyDown={handleKeyDown}
        className="w-16 rounded border-none bg-accent/20 px-1 py-0 text-center font-bold text-accent focus:outline-none focus:ring-1 focus:ring-accent"
      />
    );
  }

  return (
    <span 
      onClick={() => setIsEditing(true)} 
      className="cursor-pointer font-bold transition-colors hover:text-accent"
    >
      {value}
    </span>
  );
}

export function WorkoutList({ entries, onEditEntry, onDuplicateEntry, onDeleteEntry, onDeleteMovement, unit }: WorkoutListProps) {
  // Group entries by movement
  const grouped = entries.reduce((acc, entry) => {
    if (!acc[entry.movementName]) {
      acc[entry.movementName] = [];
    }
    acc[entry.movementName].push(entry);
    return acc;
  }, {} as Record<string, WorkoutEntry[]>);

  if (entries.length === 0) return null;

  return (
    <StaggeredList className="flex flex-col gap-6">
      {Object.entries(grouped).map(([movementName, sets]) => (
        <div key={movementName} className="card-depth overflow-hidden rounded-2xl border border-border bg-bg-secondary shadow-card hover:shadow-card-hover">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border bg-bg-tertiary/50 px-4 py-3">
            <div>
              <h3 className="font-bold text-text-primary">{movementName}</h3>
              <p className="text-xs font-medium text-text-tertiary">{sets.length} {sets.length === 1 ? 'set' : 'sets'}</p>
            </div>
            <button
              onClick={() => onDeleteMovement(movementName)}
              className="rounded-lg p-2 text-text-tertiary transition-colors hover:bg-danger/10 hover:text-danger active:scale-90"
              style={{ transitionTimingFunction: 'var(--ease-spring)' }}
            >
              <Trash2 size={18} />
            </button>
          </div>

          {/* Sets */}
          <div className="flex flex-col">
            {sets.map((set, i) => (
              <div key={set.id} className="flex items-center justify-between border-b border-border/50 px-4 py-3 last:border-0 group">
                <div className="flex w-8 items-center justify-center font-mono text-sm font-bold text-text-tertiary">
                  {i + 1}
                </div>
                
                <div className="flex flex-1 items-center justify-center gap-2 text-lg text-text-primary">
                  <InlineInput 
                    type="number" 
                    value={set.weight} 
                    onSave={(v) => onEditEntry(set.id, { weight: Number(v) || 0 })} 
                  />
                  <span className="text-sm font-medium text-text-tertiary">{unit} ×</span>
                  <InlineInput 
                    type="number" 
                    value={set.reps} 
                    onSave={(v) => onEditEntry(set.id, { reps: Number(v) || 0 })} 
                  />
                </div>

                <div className="flex w-24 justify-end gap-1">
                  <button
                    onClick={() => onDuplicateEntry(set.id)}
                    className="rounded-lg p-2 text-text-tertiary transition-colors hover:bg-bg-accent hover:text-accent active:scale-90 opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                    style={{ transitionTimingFunction: 'var(--ease-spring)' }}
                  >
                    <Copy size={16} />
                  </button>
                  <button
                    onClick={() => onDeleteEntry(set.id)}
                    className="rounded-lg p-2 text-text-tertiary transition-colors hover:bg-danger/10 hover:text-danger active:scale-90 opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                    style={{ transitionTimingFunction: 'var(--ease-spring)' }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </StaggeredList>
  );
}
