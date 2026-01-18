import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import type { Document } from '../db';
import { ChevronRight, ChevronDown, FileText, Plus } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { cn } from '../lib/utils';

interface SidebarItemProps {
  document: Document;
  level?: number;
}

const SidebarItem: React.FC<SidebarItemProps> = ({ document, level = 0 }) => {
  const [expanded, setExpanded] = useState(false);
  const navigate = useNavigate();
  const { id: activeId } = useParams();

  // Fetch children
  const children = useLiveQuery(
    () => db.documents.where('parentId').equals(document.id).toArray(),
    [document.id]
  );

  const hasChildren = children && children.length > 0;

  const isActive = activeId === document.id;

  const handleCreateChild = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const newId = crypto.randomUUID();
    await db.documents.add({
      id: newId,
      title: 'Untitled',
      content: [],
      parentId: document.id,
      properties: {},
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    setExpanded(true);
    navigate(`/doc/${newId}`);
  };

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setExpanded(!expanded);
  }

  const handleClick = () => {
    navigate(`/doc/${document.id}`);
  }

  return (
    <div className="select-none">
      <div
        className={cn(
          "group flex items-center gap-1 py-1 px-2 rounded-sm cursor-pointer hover:bg-gray-100 text-sm text-gray-700",
          isActive && "bg-gray-100 font-medium text-gray-900"
        )}
        style={{ paddingLeft: `${level * 12 + 8}px` }}
        onClick={handleClick}
      >
        <button
          onClick={handleToggle}
          className={cn(
            "p-0.5 rounded-sm hover:bg-gray-200 text-gray-400 hover:text-gray-600 transition-colors",
            !hasChildren && "opacity-0 hover:opacity-100" // Hide chevron if no children, but show on hover to allow creating? No, chevron is for expansion.
          )}
        >
          {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </button>

        <FileText size={14} className="text-gray-400" />
        <span className="flex-1 truncate">{document.title || "Untitled"}</span>

        <button
          onClick={handleCreateChild}
          className="opacity-0 group-hover:opacity-100 p-0.5 rounded-sm hover:bg-gray-200 text-gray-400 hover:text-gray-600"
          title="Add page inside"
        >
          <Plus size={14} />
        </button>
      </div>

      {expanded && children && (
        <div>
          {children.map(child => (
            <SidebarItem key={child.id} document={child} level={level + 1} />
          ))}
          {children.length === 0 && (
             <div
               className="text-xs text-gray-400 py-1 pl-[28px]"
               style={{ paddingLeft: `${(level + 1) * 12 + 24}px` }}
              >
               No pages inside
             </div>
          )}
        </div>
      )}
    </div>
  );
};

export const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  // Fetch root documents
  const rootDocs = useLiveQuery(
    async () => {
        // Dexie's equals(null) doesn't always work as expected for checking null values in some versions/backends
        // But for indexedDB 'parentId' index, we can filter.
        // Or simpler: filter in JS after fetching all (if dataset small) or use filter() on collection.
        // Correct way for null index is to use .where('parentId').equals(null) usually works if indexed properly.
        // However, if TS complains, we can cast or use filter.
        return db.documents.filter(doc => doc.parentId === null).toArray();
    }
  );

  // Handling the case where we need to query for parentId being null.
  // Dexie indexing handles nulls, but let's verify.
  // Another way is filter(doc => !doc.parentId) but that is slow for all docs.
  // We can just use 'parentId' index.
  // 'null' is a valid key in IDB.

  const handleCreateRoot = async () => {
    const newId = crypto.randomUUID();
    await db.documents.add({
      id: newId,
      title: 'Untitled',
      content: [],
      parentId: null,
      properties: {},
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    navigate(`/doc/${newId}`);
  };

  // Helper to query documents where parentId is null
  // We might need to handle empty strings as null if we aren't careful, but we defined type as string | null.

  // Note: if rootDocs is undefined it's loading.

  return (
    <div className="w-64 h-screen border-r border-gray-200 flex flex-col bg-gray-50/50">
      <div className="p-3 flex items-center justify-between">
        <div className="flex items-center gap-2 font-semibold text-gray-700">
           <div className="w-6 h-6 bg-gray-800 rounded-md flex items-center justify-center text-white text-xs">SB</div>
           Second Brain
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-2">
        {rootDocs?.map(doc => (
          <SidebarItem key={doc.id} document={doc} />
        ))}

        <button
          onClick={handleCreateRoot}
          className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-500 hover:text-gray-900 w-full hover:bg-gray-100 mt-1"
        >
          <Plus size={14} />
          <span>Add a page</span>
        </button>
      </div>
    </div>
  );
};
