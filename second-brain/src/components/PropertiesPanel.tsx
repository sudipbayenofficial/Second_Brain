import React, { useState } from 'react';
import { db } from '../db';
import { Tag, Plus, X } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';

interface PropertiesPanelProps {
  documentId: string;
}

export const PropertiesPanel: React.FC<PropertiesPanelProps> = ({ documentId }) => {
  const [newTag, setNewTag] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const document = useLiveQuery(
      () => db.documents.get(documentId),
      [documentId]
  );

  if (!document) return null;

  const tags = (document.properties?.tags as string[]) || [];

  const addTag = async () => {
      if (!newTag.trim()) return;

      const currentTags = [...tags];
      if (!currentTags.includes(newTag.trim())) {
          currentTags.push(newTag.trim());
          await db.documents.update(documentId, {
              properties: { ...document.properties, tags: currentTags }
          });
      }
      setNewTag('');
      setIsAdding(false);
  };

  const removeTag = async (tagToRemove: string) => {
      const currentTags = tags.filter(t => t !== tagToRemove);
      await db.documents.update(documentId, {
          properties: { ...document.properties, tags: currentTags }
      });
  };

  return (
    <div className="flex items-center flex-wrap gap-2 mb-6">
      <div className="flex items-center text-gray-400 text-sm gap-1 mr-2">
          <Tag size={14} />
          <span>Tags</span>
      </div>

      {tags.map(tag => (
          <div key={tag} className="flex items-center gap-1 bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-sm group">
              <span>{tag}</span>
              <button onClick={() => removeTag(tag)} className="text-gray-400 hover:text-gray-600">
                  <X size={12} />
              </button>
          </div>
      ))}

      {isAdding ? (
          <div className="flex items-center gap-1">
            <input
                className="bg-gray-50 border border-gray-200 rounded px-2 py-0.5 text-sm outline-none focus:border-blue-500 w-24"
                autoFocus
                placeholder="New tag..."
                value={newTag}
                onChange={e => setNewTag(e.target.value)}
                onKeyDown={e => {
                    if (e.key === 'Enter') addTag();
                    if (e.key === 'Escape') setIsAdding(false);
                }}
                onBlur={() => {
                    // Delay to allow click to register if clicking away?
                    // Actually just close on blur if empty, or add if not.
                    if (newTag.trim()) addTag();
                    else setIsAdding(false);
                }}
            />
          </div>
      ) : (
          <button
            onClick={() => setIsAdding(true)}
            className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 px-1.5 py-0.5 rounded transition-colors"
          >
            <Plus size={14} />
          </button>
      )}
    </div>
  );
};
