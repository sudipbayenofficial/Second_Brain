import React from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { useNavigate } from 'react-router-dom';
import { Link as LinkIcon } from 'lucide-react';

interface BacklinksPanelProps {
  documentId: string;
}

export const BacklinksPanel: React.FC<BacklinksPanelProps> = ({ documentId }) => {
  const navigate = useNavigate();

  const backlinks = useLiveQuery(async () => {
    const allDocs = await db.documents.toArray();
    return allDocs.filter(doc => {
       if (doc.id === documentId) return false;
       const contentStr = JSON.stringify(doc.content);
       // console.log("Checking backlink", doc.title, contentStr, documentId);
       return contentStr.includes(documentId);
    });
  }, [documentId]);

  if (!backlinks || backlinks.length === 0) {
      return <div className="mt-12 pt-8 border-t border-gray-100 text-xs text-gray-300">No backlinks</div>;
  }

  return (
    <div className="mt-12 pt-8 border-t border-gray-100">
      <h3 className="text-sm font-semibold text-gray-500 mb-4 flex items-center gap-2">
        <LinkIcon size={16} />
        Linked to by
      </h3>
      <div className="grid gap-2">
        {backlinks.map(doc => (
          <button
            key={doc.id}
            onClick={() => navigate(`/doc/${doc.id}`)}
            className="text-left px-3 py-2 rounded-md hover:bg-gray-50 text-gray-700 text-sm border border-transparent hover:border-gray-200 transition-all"
          >
            <div className="font-medium">{doc.title || "Untitled"}</div>
          </button>
        ))}
      </div>
    </div>
  );
};
