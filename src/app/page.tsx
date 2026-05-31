'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useSettings } from '@/contexts/SettingsContext';
import { useToast } from '@/contexts/ToastContext';
import { 
  Workout, WorkoutEntry, Movement, 
  getWorkoutByDate, getMovements, saveWorkout, deleteWorkout
} from '@/lib/firestore';
import { WorkoutForm } from '@/components/workout/WorkoutForm';
import { WorkoutList } from '@/components/workout/WorkoutList';
import { SkeletonList } from '@/components/Skeleton';

export default function Home() {
  const { user } = useAuth();
  const { settings } = useSettings();
  const { showToast } = useToast();
  
  const [movements, setMovements] = useState<Movement[]>([]);
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [loading, setLoading] = useState(true);
  
  const [confirmFinish, setConfirmFinish] = useState(false);

  // Load today's workout
  useEffect(() => {
    if (!user) return;
    
    async function loadData() {
      const today = new Date().toISOString().split('T')[0];
      const [w, m] = await Promise.all([
        getWorkoutByDate(user!.uid, today),
        getMovements(user!.uid)
      ]);
      setWorkout(w);
      setMovements(m);
      setLoading(false);
    }
    loadData();
  }, [user]);

  // Reset finish confirm timeout
  useEffect(() => {
    if (confirmFinish) {
      const timer = setTimeout(() => setConfirmFinish(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [confirmFinish]);

  const handleLogSet = async (newEntryInfo: Omit<WorkoutEntry, 'id' | 'createdAt'>) => {
    if (!user) return;
    const today = new Date().toISOString().split('T')[0];
    
    const newEntry: WorkoutEntry = {
      ...newEntryInfo,
      id: Math.random().toString(36).substring(2, 9),
      createdAt: Date.now()
    };

    let updatedWorkout: Workout;
    if (workout) {
      updatedWorkout = { ...workout, entries: [...workout.entries, newEntry] };
    } else {
      updatedWorkout = {
        date: today,
        createdAt: Date.now(),
        completed: false,
        entries: [newEntry]
      };
    }

    setWorkout(updatedWorkout); // Optimistic UI
    await saveWorkout(user.uid, updatedWorkout);
  };

  const handleEditEntry = async (id: string, updates: Partial<WorkoutEntry>) => {
    if (!workout || !user) return;
    const updatedEntries = workout.entries.map(e => e.id === id ? { ...e, ...updates } : e);
    const updatedWorkout = { ...workout, entries: updatedEntries };
    setWorkout(updatedWorkout);
    await saveWorkout(user.uid, updatedWorkout);
  };

  const handleDuplicateEntry = async (id: string) => {
    if (!workout || !user) return;
    const entryToDup = workout.entries.find(e => e.id === id);
    if (!entryToDup) return;
    
    const newEntry = { ...entryToDup, id: Math.random().toString(36).substring(2, 9), createdAt: Date.now() };
    const updatedWorkout = { ...workout, entries: [...workout.entries, newEntry] };
    setWorkout(updatedWorkout);
    await saveWorkout(user.uid, updatedWorkout);
  };

  const handleDeleteEntry = async (id: string) => {
    if (!workout || !user) return;
    const entryToDelete = workout.entries.find(e => e.id === id);
    if (!entryToDelete) return;

    const updatedEntries = workout.entries.filter(e => e.id !== id);
    const updatedWorkout = { ...workout, entries: updatedEntries };
    setWorkout(updatedWorkout);

    // Save to firestore
    if (updatedEntries.length === 0) {
      await deleteWorkout(user.uid, workout.id || workout.date);
    } else {
      await saveWorkout(user.uid, updatedWorkout);
    }

    showToast('Set deleted', 'undo', async () => {
      // Undo
      const restoredWorkout = { ...workout };
      setWorkout(restoredWorkout);
      await saveWorkout(user.uid, restoredWorkout);
    });
  };

  const handleDeleteMovement = async (movementName: string) => {
    if (!workout || !user) return;
    const entriesToKeep = workout.entries.filter(e => e.movementName !== movementName);
    const updatedWorkout = { ...workout, entries: entriesToKeep };
    
    setWorkout(updatedWorkout);

    if (entriesToKeep.length === 0) {
      await deleteWorkout(user.uid, workout.id || workout.date);
    } else {
      await saveWorkout(user.uid, updatedWorkout);
    }

    showToast(`Deleted ${movementName}`, 'undo', async () => {
      const restoredWorkout = { ...workout };
      setWorkout(restoredWorkout);
      await saveWorkout(user.uid, restoredWorkout);
    });
  };

  const handleFinishWorkout = async () => {
    if (!confirmFinish) {
      setConfirmFinish(true);
      return;
    }
    
    if (workout && user) {
      const updatedWorkout = { ...workout, completed: true };
      setWorkout(updatedWorkout);
      await saveWorkout(user.uid, updatedWorkout);
      
      const totalVolume = workout.entries.reduce((acc, e) => acc + (e.weight * e.reps), 0);
      showToast(`Finished: ${workout.entries.length} sets, ${totalVolume}${settings.unit}`, 'success');
      setConfirmFinish(false);
    }
  };

  if (loading) {
    return (
      <div className="py-6">
        <SkeletonList count={4} />
      </div>
    );
  }

  const lastEntry = workout && workout.entries.length > 0 
    ? [...workout.entries].sort((a, b) => b.createdAt - a.createdAt)[0] 
    : undefined;

  const totalSets = workout?.entries.length || 0;
  const totalVolume = workout?.entries.reduce((acc, e) => acc + (e.weight * e.reps), 0) || 0;

  return (
    <div className="py-4">
      {/* Header Volume Summary */}
      <div className="mb-6 px-2">
        <h2 className="text-xl font-bold text-text-primary">Today's Workout</h2>
        <p className="text-sm font-medium text-text-secondary">
          {totalSets} sets &middot; {totalVolume}{settings.unit} total
        </p>
      </div>

      <WorkoutForm 
        movements={movements} 
        lastEntry={lastEntry} 
        onLogSet={handleLogSet} 
        unit={settings.unit} 
      />

      {workout && workout.entries.length > 0 && (
        <>
          <div className="mb-8">
            <WorkoutList 
              entries={workout.entries}
              unit={settings.unit}
              onEditEntry={handleEditEntry}
              onDuplicateEntry={handleDuplicateEntry}
              onDeleteEntry={handleDeleteEntry}
              onDeleteMovement={handleDeleteMovement}
            />
          </div>

          <button
            onClick={handleFinishWorkout}
            className={`w-full rounded-2xl py-4 font-bold transition-all active:scale-[0.98] ${
              confirmFinish 
                ? 'bg-success text-bg-primary shadow-btn hover:shadow-btn-hover' 
                : 'bg-text-primary text-bg-primary shadow-card hover:shadow-card-hover'
            }`}
            style={{ transitionTimingFunction: 'var(--ease-spring)' }}
          >
            {confirmFinish ? 'Tap again to confirm' : 'Finish Workout'}
          </button>
        </>
      )}
    </div>
  );
}
