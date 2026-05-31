'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Movement, MovementCategory, getMovements, addMovement, deleteMovement, updateMovement } from '@/lib/firestore';
import { StaggeredList } from '@/components/StaggeredList';
import { SkeletonList } from '@/components/Skeleton';
import { Trash2, Search, Plus } from 'lucide-react';

const CATEGORIES: MovementCategory[] = ['Legs', 'Back', 'Chest', 'Shoulders', 'Arms', 'Core', 'Cardio', 'Other'];

export default function MovementsPage() {
  const { user } = useAuth();
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [filterCat, setFilterCat] = useState<MovementCategory | 'All'>('All');
  const [search, setSearch] = useState('');

  const [newName, setNewName] = useState('');
  const [newCat, setNewCat] = useState<MovementCategory>('Legs');

  useEffect(() => {
    if (user) {
      getMovements(user.uid).then(m => {
        setMovements(m.sort((a, b) => a.name.localeCompare(b.name)));
        setLoading(false);
      });
    }
  }, [user]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newName.trim()) return;

    const movement: Omit<Movement, 'id'> = {
      name: newName.trim(),
      category: newCat,
      isCustom: true
    };

    // Optimistic UI
    const tempId = 'temp-' + Date.now();
    setMovements([...movements, { ...movement, id: tempId }].sort((a, b) => a.name.localeCompare(b.name)));
    setNewName('');

    const id = await addMovement(user.uid, movement);
    setMovements(prev => prev.map(m => m.id === tempId ? { ...m, id } : m));
  };

  const handleDelete = async (id: string) => {
    if (!user) return;
    setMovements(prev => prev.filter(m => m.id !== id));
    await deleteMovement(user.uid, id);
  };

  const filtered = movements.filter(m => {
    const matchCat = filterCat === 'All' || m.category === filterCat;
    const matchSearch = m.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  if (loading) return <div className="py-6"><SkeletonList count={6} /></div>;

  return (
    <div className="py-4 flex flex-col gap-6">
      <h2 className="text-xl font-bold text-text-primary px-2">Movements</h2>

      {/* Add Custom Movement */}
      <form onSubmit={handleAdd} className="card-depth bg-bg-secondary border border-border p-4 rounded-2xl shadow-card flex flex-col gap-3">
        <h3 className="font-semibold text-text-primary text-sm">Add Custom Movement</h3>
        <div className="flex gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Movement name..."
            className="flex-1 bg-bg-primary border border-border rounded-xl px-3 py-2 text-text-primary focus:border-accent outline-none"
            required
          />
          <select
            value={newCat}
            onChange={(e) => setNewCat(e.target.value as MovementCategory)}
            className="w-28 bg-bg-primary border border-border rounded-xl px-2 py-2 text-text-primary focus:border-accent outline-none"
          >
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <button 
            type="submit"
            className="bg-accent text-white p-2 rounded-xl active:scale-95 transition-transform"
          >
            <Plus size={24} />
          </button>
        </div>
      </form>

      {/* Filters */}
      <div className="flex flex-col gap-3 px-1">
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search movements..."
            className="w-full bg-bg-secondary border border-border rounded-xl pl-10 pr-4 py-3 text-text-primary focus:border-accent outline-none shadow-sm"
          />
        </div>

        <div className="flex overflow-x-auto gap-2 pb-2 scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
          {(['All', ...CATEGORIES] as const).map(cat => (
            <button
              key={cat}
              onClick={() => setFilterCat(cat)}
              className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-bold transition-all ${
                filterCat === cat 
                  ? 'bg-accent text-white shadow-btn' 
                  : 'bg-bg-secondary text-text-secondary border border-border hover:bg-bg-tertiary'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <StaggeredList className="flex flex-col gap-2">
        {filtered.map(m => (
          <div key={m.id || m.name} className="flex justify-between items-center bg-bg-secondary border border-border rounded-xl p-3 shadow-sm hover:border-accent/50 transition-colors">
            <div className="flex flex-col">
              <span className="font-semibold text-text-primary">{m.name}</span>
              <span className="text-xs text-text-tertiary font-medium">{m.category}</span>
            </div>
            {m.isCustom && (
              <button 
                onClick={() => m.id && handleDelete(m.id)}
                className="p-2 text-text-tertiary hover:text-danger hover:bg-danger/10 rounded-lg active:scale-90 transition-transform"
              >
                <Trash2 size={18} />
              </button>
            )}
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-8 text-text-tertiary">
            No movements found.
          </div>
        )}
      </StaggeredList>
    </div>
  );
}
