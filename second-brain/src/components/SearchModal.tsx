import React, { useState, useEffect, useRef } from 'react';
import { Search, FileText, X } from 'lucide-react';
import { db } from '../db';
import type { Document } from '../db';
import { useNavigate } from 'react-router-dom';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect?: (doc: Document) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose, onSelect }) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const [results, setResults] = useState<Document[]>([]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Search Logic
  useEffect(() => {
    const searchDocs = async () => {
      if (!query.trim()) {
        setResults([]);
        return;
      }

      const lowerQuery = query.toLowerCase();

      // Full text search is hard in IndexedDB without a dedicated index or library like FlexSearch.
      // For now, we filter all docs (efficient enough for < 1000 docs).
      // Ideally we would use a full text search library.

      const allDocs = await db.documents.toArray();
      const filtered = allDocs.filter(doc =>
        doc.title.toLowerCase().includes(lowerQuery) ||
        // Rudimentary content search: check if query exists in stringified content
        // (This is not performant for large DBs but fine for a "Second Brain" prototype)
        JSON.stringify(doc.content).toLowerCase().includes(lowerQuery)
      );

      setResults(filtered.slice(0, 10));
    };

    // Debounce
    const timeout = setTimeout(searchDocs, 200);
    return () => clearTimeout(timeout);
  }, [query]);

  const handleSelect = (doc: Document) => {
    if (onSelect) {
        onSelect(doc);
    } else {
        navigate(`/doc/${doc.id}`);
    }
    onClose();
    setQuery('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] bg-black/20 backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-full max-w-lg bg-white rounded-lg shadow-2xl border border-gray-200 overflow-hidden flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center px-4 border-b border-gray-100">
          <Search size={18} className="text-gray-400" />
          <input
            ref={inputRef}
            className="flex-1 px-3 py-4 outline-none text-gray-700 placeholder:text-gray-400"
            placeholder="Search notes..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => {
                if (e.key === 'Escape') onClose();
            }}
          />
          {query && (
              <button onClick={() => setQuery('')}>
                  <X size={16} className="text-gray-400 hover:text-gray-600"/>
              </button>
          )}
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
            {results.length === 0 && query && (
                <div className="text-center py-8 text-gray-500 text-sm">No results found</div>
            )}

            {results.map(doc => (
                <button
                    key={doc.id}
                    onClick={() => handleSelect(doc)}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-md hover:bg-gray-100 text-left group"
                >
                    <FileText size={16} className="text-gray-400 group-hover:text-gray-600" />
                    <div className="flex-1 truncate">
                        <div className="text-sm font-medium text-gray-700 group-hover:text-gray-900">{doc.title || "Untitled"}</div>
                        {/* Could show breadcrumb or snippet here */}
                    </div>
                </button>
            ))}

            {!query && (
                 <div className="text-center py-4 text-xs text-gray-400">Type to search...</div>
            )}
        </div>
      </div>
    </div>
  );
};
