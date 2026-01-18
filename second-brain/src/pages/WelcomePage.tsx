import React from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../db';
import { Plus } from 'lucide-react';

export const WelcomePage: React.FC = () => {
  const navigate = useNavigate();

  const handleCreateFirst = async () => {
    const newId = crypto.randomUUID();
    await db.documents.add({
      id: newId,
      title: 'Getting Started',
      content: [
        {
          id: crypto.randomUUID(),
          type: "heading",
          props: { textColor: "default", backgroundColor: "default", textAlignment: "left", level: 1 },
          content: [{ type: "text", text: "Welcome to Second Brain", styles: {} }],
          children: []
        },
        {
            id: crypto.randomUUID(),
            type: "paragraph",
            props: { textColor: "default", backgroundColor: "default", textAlignment: "left" },
            content: [{ type: "text", text: "This is a block-based editor. Type '/' to see commands.", styles: {} }],
            children: []
        }
      ],
      parentId: null,
      properties: {},
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    navigate(`/doc/${newId}`);
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-8">
      <h2 className="text-xl font-medium text-gray-800 mb-2">Welcome to Second Brain</h2>
      <p className="mb-6 max-w-md text-center">
        A minimalist, offline-first workspace. Create a page to get started.
      </p>
      <button
        onClick={handleCreateFirst}
        className="flex items-center gap-2 bg-gray-900 text-white px-4 py-2 rounded-md hover:bg-gray-800 transition-colors"
      >
        <Plus size={16} />
        Create Page
      </button>
    </div>
  );
};
