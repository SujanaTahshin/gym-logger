'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useSettings } from '@/contexts/SettingsContext';
import { Workout, getWorkouts, saveWorkout, deleteWorkout, WorkoutEntry } from '@/lib/firestore';
import { WorkoutList } from '@/components/workout/WorkoutList';
import { StaggeredList } from '@/components/StaggeredList';
import { SkeletonList } from '@/components/Skeleton';
import { Modal } from '@/components/Modal';
import { ChevronDown, ChevronUp, Trash2 } from 'lucide-react';

// Helper to group by week
function getWeekLabel(dateStr: string) {
  const d = new Date(dateStr);
  const day = d.getDay(); // 0 is Sunday
  const diff = d.getDate() - day;
  const sunday = new Date(d.setDate(diff));
  
  const formatter = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const start = formatter.format(sunday);
  
  const endD = new Date(sunday);
  endD.setDate(endD.getDate() + 6);
  const end = formatter.format(endD);
  
  return `Week of ${start} — ${end}`;
}

function getRelativeDateLabel(dateStr: string) {
  const d = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  
  return new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'short', day: 'numeric' }).format(d);
}

export default function HistoryPage() {
  const { user } = useAuth();
  const { settings } = useSettings();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);

  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Modals state
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    type: 'workout' | 'movement' | null;
    workoutId?: string;
    movementName?: string;
  }>({ isOpen: false, type: null });

  useEffect(() => {
    if (user) {
      getWorkouts(user.uid).then(ws => {
        setWorkouts(ws);
        setLoading(false);
      });
    }
  }, [user]);

  const handleDeleteWorkoutConfirm = async () => {
    if (!user || !deleteModal.workoutId) return;
    const wId = deleteModal.workoutId;
    
    setWorkouts(prev => prev.filter(w => (w.id || w.date) !== wId));
    setDeleteModal({ isOpen: false, type: null });
    await deleteWorkout(user.uid, wId);
  };

  const handleDeleteMovementConfirm = async () => {
    if (!user || !deleteModal.workoutId || !deleteModal.movementName) return;
    const wId = deleteModal.workoutId;
    const mName = deleteModal.movementName;

    const wIndex = workouts.findIndex(w => (w.id || w.date) === wId);
    if (wIndex === -1) return;

    const workout = workouts[wIndex];
    const newEntries = workout.entries.filter(e => e.movementName !== mName);

    const updatedWorkouts = [...workouts];

    if (newEntries.length === 0) {
      updatedWorkouts.splice(wIndex, 1);
      setWorkouts(updatedWorkouts);
      await deleteWorkout(user.uid, wId);
    } else {
      const updatedWorkout = { ...workout, entries: newEntries };
      updatedWorkouts[wIndex] = updatedWorkout;
      setWorkouts(updatedWorkouts);
      await saveWorkout(user.uid, updatedWorkout);
    }
    
    setDeleteModal({ isOpen: false, type: null });
  };

  const updateWorkoutInState = async (wId: string, updater: (w: Workout) => Workout | null) => {
    if (!user) return;
    const wIndex = workouts.findIndex(w => (w.id || w.date) === wId);
    if (wIndex === -1) return;

    const updatedWorkout = updater(workouts[wIndex]);
    const updatedWorkouts = [...workouts];

    if (!updatedWorkout || updatedWorkout.entries.length === 0) {
      updatedWorkouts.splice(wIndex, 1);
      setWorkouts(updatedWorkouts);
      await deleteWorkout(user.uid, wId);
    } else {
      updatedWorkouts[wIndex] = updatedWorkout;
      setWorkouts(updatedWorkouts);
      await saveWorkout(user.uid, updatedWorkout);
    }
  };

  const groupedWorkouts = workouts.reduce((acc, w) => {
    const label = getWeekLabel(w.date);
    if (!acc[label]) acc[label] = [];
    acc[label].push(w);
    return acc;
  }, {} as Record<string, Workout[]>);

  if (loading) {
    return (
      <div className="py-6">
        <SkeletonList count={5} />
      </div>
    );
  }

  if (workouts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="mb-4 rounded-full bg-bg-tertiary p-6 text-text-tertiary">
          <Trash2 size={48} />
        </div>
        <h2 className="mb-2 text-xl font-bold text-text-primary">No workouts yet</h2>
        <p className="text-text-secondary">Your completed workouts will appear here.</p>
      </div>
    );
  }

  return (
    <div className="py-4">
      {Object.entries(groupedWorkouts).map(([weekLabel, weekWorkouts]) => (
        <div key={weekLabel} className="mb-8">
          <h2 className="mb-4 text-sm font-bold tracking-wider text-accent uppercase">
            {weekLabel}
          </h2>
          <StaggeredList className="flex flex-col gap-4">
            {weekWorkouts.map(workout => {
              const wId = workout.id || workout.date;
              const isExpanded = expandedId === wId;
              const moveNames = Array.from(new Set(workout.entries.map(e => e.movementName)));
              const preview = moveNames.slice(0, 3).join(', ') + (moveNames.length > 3 ? '...' : '');

              return (
                <div key={wId} className="card-depth overflow-hidden rounded-2xl border border-border bg-bg-secondary shadow-card hover:shadow-card-hover">
                  <div 
                    className="flex cursor-pointer items-center justify-between p-4"
                    onClick={() => setExpandedId(isExpanded ? null : wId)}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-text-primary">{getRelativeDateLabel(workout.date)}</h3>
                        <span className="rounded bg-accent/10 px-2 py-0.5 text-xs font-bold text-accent">
                          {workout.entries.length} sets
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-text-secondary truncate pr-4">{preview}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteModal({ isOpen: true, type: 'workout', workoutId: wId });
                        }}
                        className="rounded-lg p-2 text-text-tertiary transition-colors hover:bg-danger/10 hover:text-danger active:scale-90"
                      >
                        <Trash2 size={18} />
                      </button>
                      <div className="text-text-tertiary">
                        {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                      </div>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="border-t border-border bg-bg-primary p-4 animate-slide-up">
                      <WorkoutList 
                        entries={workout.entries}
                        unit={settings.unit}
                        onEditEntry={(id, updates) => {
                          updateWorkoutInState(wId, w => {
                            const entries = w.entries.map(e => e.id === id ? { ...e, ...updates } : e);
                            return { ...w, entries };
                          });
                        }}
                        onDuplicateEntry={(id) => {
                          updateWorkoutInState(wId, w => {
                            const toDup = w.entries.find(e => e.id === id);
                            if (!toDup) return w;
                            const newEntry = { ...toDup, id: Math.random().toString(36).substring(2, 9), createdAt: Date.now() };
                            return { ...w, entries: [...w.entries, newEntry] };
                          });
                        }}
                        onDeleteEntry={(id) => {
                          updateWorkoutInState(wId, w => {
                            const entries = w.entries.filter(e => e.id !== id);
                            return { ...w, entries };
                          });
                        }}
                        onDeleteMovement={(mName) => {
                          setDeleteModal({ isOpen: true, type: 'movement', workoutId: wId, movementName: mName });
                        }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </StaggeredList>
        </div>
      ))}

      {/* Modals */}
      <Modal
        isOpen={deleteModal.isOpen && deleteModal.type === 'workout'}
        onClose={() => setDeleteModal({ isOpen: false, type: null })}
        title="Delete Workout?"
      >
        <p className="mb-6 text-text-secondary">This action cannot be undone.</p>
        <div className="flex gap-3">
          <button
            onClick={() => setDeleteModal({ isOpen: false, type: null })}
            className="flex-1 rounded-xl border border-border bg-bg-primary py-3 font-semibold text-text-primary transition-transform active:scale-95"
          >
            Cancel
          </button>
          <button
            onClick={handleDeleteWorkoutConfirm}
            className="flex-1 rounded-xl bg-danger py-3 font-semibold text-white shadow-btn transition-transform hover:bg-danger-hover active:scale-95"
          >
            Delete
          </button>
        </div>
      </Modal>

      <Modal
        isOpen={deleteModal.isOpen && deleteModal.type === 'movement'}
        onClose={() => setDeleteModal({ isOpen: false, type: null })}
        title={`Delete ${deleteModal.movementName}?`}
      >
        <p className="mb-6 text-text-secondary">This will remove all sets for this movement.</p>
        <div className="flex gap-3">
          <button
            onClick={() => setDeleteModal({ isOpen: false, type: null })}
            className="flex-1 rounded-xl border border-border bg-bg-primary py-3 font-semibold text-text-primary transition-transform active:scale-95"
          >
            Cancel
          </button>
          <button
            onClick={handleDeleteMovementConfirm}
            className="flex-1 rounded-xl bg-danger py-3 font-semibold text-white shadow-btn transition-transform hover:bg-danger-hover active:scale-95"
          >
            Delete
          </button>
        </div>
      </Modal>
    </div>
  );
}
