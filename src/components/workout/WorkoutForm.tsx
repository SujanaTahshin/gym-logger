'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Movement, WorkoutEntry } from '@/lib/firestore';
import { Plus, Repeat } from 'lucide-react';

interface WorkoutFormProps {
  movements: Movement[];
  lastEntry?: WorkoutEntry;
  onLogSet: (entry: Omit<WorkoutEntry, 'id' | 'createdAt'>) => void;
  unit: 'kg' | 'lbs';
}

export function WorkoutForm({ movements, lastEntry, onLogSet, unit }: WorkoutFormProps) {
  const [movementName, setMovementName] = useState('');
  const [reps, setReps] = useState<string>('');
  const [weight, setWeight] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [showNotes, setShowNotes] = useState(false);
  
  const [suggestions, setSuggestions] = useState<Movement[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (lastEntry) {
      // Prefill if we don't have active input
      if (!movementName) setMovementName(lastEntry.movementName);
      if (!reps) setReps(lastEntry.reps.toString());
      if (!weight) setWeight(lastEntry.weight.toString());
    }
  }, [lastEntry, movementName, reps, weight]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMovementChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setMovementName(val);
    if (val.length > 0) {
      const filtered = movements
        .filter(m => m.name.toLowerCase().includes(val.toLowerCase()))
        .slice(0, 8);
      setSuggestions(filtered);
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  };

  const selectMovement = (name: string) => {
    setMovementName(name);
    setShowSuggestions(false);
    // Move focus to reps or weight
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!movementName || !reps) return;
    
    onLogSet({
      movementName,
      reps: Number(reps),
      weight: Number(weight) || 0,
      unit,
      notes: showNotes ? notes : undefined
    });
    
    // Refocus movement for rapid logging
    if (inputRef.current) inputRef.current.focus();
  };

  const handleRepeatLast = () => {
    if (!lastEntry) return;
    onLogSet({
      movementName: lastEntry.movementName,
      reps: lastEntry.reps,
      weight: lastEntry.weight,
      unit: lastEntry.unit,
      notes: lastEntry.notes
    });
  };

  return (
    <form onSubmit={handleSubmit} className="mb-8 rounded-3xl border border-border bg-bg-secondary p-5 shadow-card card-depth">
      <div className="relative mb-4" ref={wrapperRef}>
        <label className="mb-1 block text-sm font-medium text-text-secondary">Movement</label>
        <input
          ref={inputRef}
          type="text"
          value={movementName}
          onChange={handleMovementChange}
          onFocus={() => movementName && setShowSuggestions(true)}
          className="w-full rounded-xl border border-border bg-bg-primary px-4 py-3.5 text-lg font-medium text-text-primary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
          placeholder="e.g. Bench Press"
          required
        />
        
        {showSuggestions && suggestions.length > 0 && (
          <ul className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-xl border border-border bg-bg-secondary py-1 shadow-card-lg animate-fade-in">
            {suggestions.map((m) => (
              <li
                key={m.id || m.name}
                onClick={() => selectMovement(m.name)}
                className="cursor-pointer px-4 py-3 hover:bg-bg-tertiary active:bg-bg-accent"
              >
                <div className="font-medium text-text-primary">{m.name}</div>
                <div className="text-xs text-text-tertiary">{m.category}</div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mb-5 flex gap-4">
        <div className="flex-1">
          <label className="mb-1 block text-sm font-medium text-text-secondary">Weight ({unit})</label>
          <input
            type="number"
            step="any"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            className="w-full rounded-xl border border-border bg-bg-primary px-4 py-3.5 text-lg font-bold text-text-primary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            placeholder="0"
          />
        </div>
        <div className="flex-1">
          <label className="mb-1 block text-sm font-medium text-text-secondary">Reps</label>
          <input
            type="number"
            value={reps}
            onChange={(e) => setReps(e.target.value)}
            className="w-full rounded-xl border border-border bg-bg-primary px-4 py-3.5 text-lg font-bold text-text-primary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            placeholder="0"
            required
          />
        </div>
      </div>

      {showNotes && (
        <div className="mb-5 animate-slide-up">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-xl border border-border bg-bg-primary px-4 py-3 text-base text-text-primary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            placeholder="Add notes..."
            rows={2}
          />
        </div>
      )}

      <div className="flex flex-col gap-3">
        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-4 text-lg font-bold text-text-on-accent shadow-btn transition-transform hover:shadow-btn-hover active:scale-[0.98] active:bg-accent-active active:shadow-btn-pressed"
          style={{ transitionTimingFunction: 'var(--ease-spring)' }}
        >
          <Plus size={24} />
          Log Set
        </button>

        <div className="flex gap-3">
          {lastEntry && (
            <button
              type="button"
              onClick={handleRepeatLast}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-bg-tertiary px-4 py-3 font-semibold text-text-primary transition-transform active:scale-95"
              style={{ transitionTimingFunction: 'var(--ease-spring)' }}
            >
              <Repeat size={18} />
              Repeat {lastEntry.weight}{unit} × {lastEntry.reps}
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowNotes(!showNotes)}
            className="rounded-xl border border-border bg-bg-primary px-4 py-3 font-medium text-text-secondary transition-transform active:scale-95"
            style={{ transitionTimingFunction: 'var(--ease-spring)' }}
          >
            {showNotes ? 'Hide Notes' : 'Add Notes'}
          </button>
        </div>
      </div>
    </form>
  );
}
