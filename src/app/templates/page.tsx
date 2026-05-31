'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useSettings } from '@/contexts/SettingsContext';
import { useToast } from '@/contexts/ToastContext';
import { Template, getTemplates, saveTemplate, deleteTemplate, Movement, getMovements, addEntriesToWorkout, WorkoutEntry } from '@/lib/firestore';
import { TemplateEditor } from '@/components/TemplateEditor';
import { StaggeredList } from '@/components/StaggeredList';
import { SkeletonList } from '@/components/Skeleton';
import { Edit2, Play, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function TemplatesPage() {
  const { user } = useAuth();
  const { settings } = useSettings();
  const { showToast } = useToast();
  const router = useRouter();

  const [templates, setTemplates] = useState<Template[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingTemplateId, setLoadingTemplateId] = useState<string | null>(null);

  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);

  useEffect(() => {
    if (user) {
      Promise.all([
        getTemplates(user.uid),
        getMovements(user.uid)
      ]).then(([t, m]) => {
        setTemplates(t);
        setMovements(m);
        setLoading(false);
      });
    }
  }, [user]);

  const handleLoadTemplate = async (template: Template) => {
    if (!user) return;
    setLoadingTemplateId(template.id || null);
    
    const today = new Date().toISOString().split('T')[0];
    const entriesToLoad: WorkoutEntry[] = template.entries.map(e => ({
      ...e,
      id: Math.random().toString(36).substring(2, 9),
      createdAt: Date.now()
    }));

    await addEntriesToWorkout(user.uid, today, entriesToLoad);
    
    showToast('Loaded!', 'success');
    setLoadingTemplateId(null);
    router.push('/');
  };

  const handleDeleteTemplate = async (id: string) => {
    if (!user) return;
    setTemplates(prev => prev.filter(t => t.id !== id));
    await deleteTemplate(user.uid, id);
  };

  const handleSaveTemplate = async (updated: Template) => {
    if (!user) return;
    
    const isNew = !updated.id;
    const tempId = updated.id || 'temp-' + Date.now();
    
    // Optimistic update
    if (isNew) {
      setTemplates([...templates, { ...updated, id: tempId }]);
    } else {
      setTemplates(prev => prev.map(t => t.id === updated.id ? updated : t));
    }
    
    setEditingTemplate(null);
    
    const realId = await saveTemplate(user.uid, updated);
    
    // Fix temp ID
    if (isNew) {
      setTemplates(prev => prev.map(t => t.id === tempId ? { ...t, id: realId } : t));
    }
  };

  if (loading) {
    return <div className="py-6"><SkeletonList count={4} /></div>;
  }

  if (editingTemplate) {
    return (
      <div className="py-4 pb-12">
        <TemplateEditor 
          template={editingTemplate}
          movements={movements}
          unit={settings.unit}
          onSave={handleSaveTemplate}
          onCancel={() => setEditingTemplate(null)}
        />
      </div>
    );
  }

  return (
    <div className="py-4">
      <div className="flex items-center justify-between mb-6 px-2">
        <h2 className="text-xl font-bold text-text-primary">Templates</h2>
        <button 
          onClick={() => setEditingTemplate({ name: '', entries: [], createdAt: Date.now(), order: templates.length })}
          className="text-accent font-bold px-3 py-1 bg-accent/10 rounded-lg hover:bg-accent/20 active:scale-95 transition-all"
        >
          New
        </button>
      </div>

      {templates.length === 0 ? (
        <div className="text-center py-20 text-text-secondary">
          <p>No templates yet.</p>
          <p className="text-sm mt-2">Create one to get started quickly!</p>
        </div>
      ) : (
        <StaggeredList className="flex flex-col gap-4">
          {templates.map(template => {
            const isLoading = loadingTemplateId === template.id;
            const preview = Array.from(new Set(template.entries.map(e => e.movementName))).join(', ');
            
            return (
              <div key={template.id} className="card-depth bg-bg-secondary border border-border rounded-2xl p-5 shadow-card hover:shadow-card-hover flex flex-col gap-4">
                <div>
                  <h3 className="font-bold text-text-primary text-lg">{template.name}</h3>
                  <p className="text-sm text-text-secondary mt-1 truncate">{preview || 'Empty template'}</p>
                </div>
                
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleLoadTemplate(template)}
                    disabled={isLoading}
                    className="flex-1 bg-accent text-white font-bold py-2.5 rounded-xl flex justify-center items-center gap-2 shadow-btn hover:shadow-btn-hover active:scale-95 disabled:opacity-70 transition-all"
                    style={{ transitionTimingFunction: 'var(--ease-spring)' }}
                  >
                    {isLoading ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <Play size={18} fill="currentColor" />
                        Load
                      </>
                    )}
                  </button>
                  <button 
                    onClick={() => setEditingTemplate(template)}
                    className="px-4 bg-bg-tertiary text-text-primary font-semibold rounded-xl flex items-center justify-center hover:bg-border active:scale-95 transition-all"
                  >
                    <Edit2 size={18} />
                  </button>
                  <button 
                    onClick={() => template.id && handleDeleteTemplate(template.id)}
                    className="px-4 text-text-tertiary hover:bg-danger/10 hover:text-danger rounded-xl flex items-center justify-center active:scale-95 transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            );
          })}
        </StaggeredList>
      )}
    </div>
  );
}
