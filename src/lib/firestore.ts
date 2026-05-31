import { db } from './firebase';
import { collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, query, orderBy, writeBatch } from 'firebase/firestore';

export type MovementCategory = 'Legs' | 'Back' | 'Chest' | 'Shoulders' | 'Arms' | 'Core' | 'Cardio' | 'Other';

export interface Movement {
  id?: string;
  name: string;
  category: MovementCategory;
  isCustom: boolean;
}

export interface WorkoutEntry {
  id: string;
  movementName: string;
  reps: number;
  weight: number;
  unit: 'kg' | 'lbs';
  notes?: string;
  createdAt: number;
}

export interface Workout {
  id?: string;
  date: string; // YYYY-MM-DD
  entries: WorkoutEntry[];
  createdAt: number;
  completed: boolean;
}

export interface TemplateEntry {
  movementName: string;
  reps: number;
  weight: number;
  unit: 'kg' | 'lbs';
}

export interface Template {
  id?: string;
  name: string;
  entries: TemplateEntry[];
  createdAt: number;
  order: number;
}

export interface Settings {
  unit: 'kg' | 'lbs';
  theme: 'system' | 'light' | 'dark';
}

// ---------------------------------------------------------
// Helper to get collection ref
const getColRef = (userId: string, colName: string) => collection(db, 'users', userId, colName);
const getDocRef = (userId: string, colName: string, docId: string) => doc(db, 'users', userId, colName, docId);

// ---------------------------------------------------------
// Movements
export async function getMovements(userId: string): Promise<Movement[]> {
  const snapshot = await getDocs(getColRef(userId, 'movements'));
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Movement));
}

export async function addMovement(userId: string, movement: Omit<Movement, 'id'>): Promise<string> {
  const newRef = doc(getColRef(userId, 'movements'));
  await setDoc(newRef, movement);
  return newRef.id;
}

export async function updateMovement(userId: string, movementId: string, data: Partial<Movement>): Promise<void> {
  await updateDoc(getDocRef(userId, 'movements', movementId), data);
}

export async function deleteMovement(userId: string, movementId: string): Promise<void> {
  await deleteDoc(getDocRef(userId, 'movements', movementId));
}

export async function seedMovements(userId: string, movements: Omit<Movement, 'id'>[]): Promise<void> {
  const batch = writeBatch(db);
  movements.forEach(m => {
    const ref = doc(getColRef(userId, 'movements'));
    batch.set(ref, m);
  });
  await batch.commit();
}

// ---------------------------------------------------------
// Workouts
export async function getWorkouts(userId: string): Promise<Workout[]> {
  const q = query(getColRef(userId, 'workouts'), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  const workouts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Workout));
  // filter out workouts with 0 entries
  return workouts.filter(w => w.entries && w.entries.length > 0);
}

export async function getWorkoutByDate(userId: string, date: string): Promise<Workout | null> {
  // Try to load workout by date ID, assume ID is the date string
  const docSnap = await getDoc(getDocRef(userId, 'workouts', date));
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as Workout;
  }
  return null;
}

export async function saveWorkout(userId: string, workout: Workout): Promise<string> {
  // We use date as the document ID to enforce one workout per day in this simple schema
  const docId = workout.id || workout.date;
  await setDoc(getDocRef(userId, 'workouts', docId), workout);
  return docId;
}

export async function deleteWorkout(userId: string, workoutId: string): Promise<void> {
  await deleteDoc(getDocRef(userId, 'workouts', workoutId));
}

export async function addEntriesToWorkout(userId: string, workoutDate: string, newEntries: WorkoutEntry[]): Promise<Workout> {
  const docRef = getDocRef(userId, 'workouts', workoutDate);
  const docSnap = await getDoc(docRef);
  
  let workout: Workout;
  if (docSnap.exists()) {
    workout = { id: docSnap.id, ...docSnap.data() } as Workout;
    workout.entries = [...workout.entries, ...newEntries];
    await updateDoc(docRef, { entries: workout.entries });
  } else {
    workout = {
      date: workoutDate,
      entries: newEntries,
      createdAt: Date.now(),
      completed: false,
    };
    await setDoc(docRef, workout);
  }
  return workout;
}

export async function addEntryToWorkout(userId: string, workoutDate: string, entry: WorkoutEntry): Promise<Workout> {
  return addEntriesToWorkout(userId, workoutDate, [entry]);
}

export async function removeEntryFromWorkout(userId: string, workoutId: string, entryId: string): Promise<Workout | null> {
  const docRef = getDocRef(userId, 'workouts', workoutId);
  const docSnap = await getDoc(docRef);
  if (!docSnap.exists()) return null;
  
  const workout = { id: docSnap.id, ...docSnap.data() } as Workout;
  workout.entries = workout.entries.filter(e => e.id !== entryId);
  
  if (workout.entries.length === 0) {
    await deleteDoc(docRef);
    return { ...workout, entries: [] };
  } else {
    await updateDoc(docRef, { entries: workout.entries });
    return workout;
  }
}

// ---------------------------------------------------------
// Templates
export async function getTemplates(userId: string): Promise<Template[]> {
  const q = query(getColRef(userId, 'templates'), orderBy('order', 'asc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Template));
}

export async function saveTemplate(userId: string, template: Template): Promise<string> {
  if (template.id) {
    await updateDoc(getDocRef(userId, 'templates', template.id), { ...template });
    return template.id;
  } else {
    const newRef = doc(getColRef(userId, 'templates'));
    await setDoc(newRef, template);
    return newRef.id;
  }
}

export async function deleteTemplate(userId: string, templateId: string): Promise<void> {
  await deleteDoc(getDocRef(userId, 'templates', templateId));
}

// ---------------------------------------------------------
// Settings
export async function getSettings(userId: string): Promise<Settings> {
  const docRef = getDocRef(userId, 'settings', 'current');
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return docSnap.data() as Settings;
  }
  // Default
  const defaultSettings: Settings = { unit: 'kg', theme: 'system' };
  await setDoc(docRef, defaultSettings);
  return defaultSettings;
}

export async function updateSettings(userId: string, settings: Partial<Settings>): Promise<void> {
  const docRef = getDocRef(userId, 'settings', 'current');
  await updateDoc(docRef, settings);
}
