import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import "@blocknote/core/fonts/inter.css";
import { useCreateBlockNote, SuggestionMenuController, getDefaultReactSlashMenuItems } from "@blocknote/react";
import { BlockNoteView } from "@blocknote/mantine";
import "@blocknote/mantine/style.css";
import { type PartialBlock } from "@blocknote/core";
import { PropertiesPanel } from '../components/PropertiesPanel';
import { BacklinksPanel } from '../components/BacklinksPanel';
import { SearchModal } from "../components/SearchModal";
import { type Document } from '../db';

// Debounce helper
function debounce<T extends (...args: any[]) => any>(func: T, wait: number): (...args: Parameters<T>) => void {
  let timeout: any;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export const DocumentPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [title, setTitle] = useState('');

  // Fetch document meta
  const document = useLiveQuery(
    () => (id ? db.documents.get(id) : undefined),
    [id]
  );

  // Editor instance
  const editor = useCreateBlockNote({
    initialContent: document?.content as PartialBlock[] || undefined, // undefined means empty
  });

  // Effect to load content when document changes (switching docs)
  useEffect(() => {
    if (document && editor) {
        // Only if the editor is empty or we switched IDs drastically?
        // We need to be careful not to overwrite if we are typing.
        // But switching URL params means complete remount usually unless we memoize.

        // Actually, creating a new editor instance per document is safer for now
        // to avoid state bleeding.
        // useCreateBlockNote handles instance creation.
    }
  }, [document, editor]);

  // We need to handle title updates separately or as part of the document
  useEffect(() => {
    if (document) {
      setTitle(document.title);
    }
  }, [document?.title]); // Only update local title state if DB title changes from outside (not perfect but ok)

  // Save handler
  const saveContent = useCallback(async (content: any) => {
    if (id) {
        await db.documents.update(id, {
            content: content,
            updatedAt: Date.now()
        });
    }
  }, [id]);

  // Handle title change
  const handleTitleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const newTitle = e.target.value;
      setTitle(newTitle);
      if (id) {
          await db.documents.update(id, {
              title: newTitle,
              updatedAt: Date.now()
          });
      }
  };

  if (!document) {
      return <div className="flex-1 flex items-center justify-center text-gray-400">Loading...</div>;
  }

  // Key trick: force re-creation of editor when ID changes by using a key on the wrapper or just conditional rendering?
  // Actually, passing `key={id}` to the component that calls useCreateBlockNote is the best way to reset it.

  return (
    <div className="flex-1 h-full overflow-y-auto bg-white">
        <div className="max-w-4xl mx-auto py-12 px-8">
            <input
                value={title || ''}
                onChange={handleTitleChange}
                placeholder="Untitled"
                className="text-4xl font-bold text-gray-900 placeholder:text-gray-300 w-full outline-none bg-transparent mb-4"
            />

            <PropertiesPanel documentId={id || ''} />

            {/* We render a wrapper component that takes the initial content to force reset on ID change */}
            <EditorWrapper
                key={id} // Crucial: Re-mounts editor when switching documents
                initialContent={document.content && document.content.length > 0 ? document.content : undefined}
                onChange={(content) => saveContent(content)} // Direct save or debounce? Let wrapper handle?
                // Let's pass the save function
            />

            <BacklinksPanel documentId={id || ''} />
        </div>
    </div>
  );
};

// Wrapper to handle editor lifecycle
const EditorWrapper: React.FC<{
    initialContent: PartialBlock[] | undefined,
    onChange: (content: any) => void
}> = ({ initialContent, onChange }) => {

    const [isLinkPickerOpen, setIsLinkPickerOpen] = useState(false);
    const [editorRef, setEditorRef] = useState<any>(null); // To store editor instance for inserting link

    const insertLink = (doc: Document) => {
        if (editorRef) {
             editorRef.insertInlineContent([
                {
                    type: "link",
                    content: doc.title || "Untitled",
                    href: `#/doc/${doc.id}`
                },
                { type: "text", text: " ", styles: {} } // Add space after
             ]);
        }
        setIsLinkPickerOpen(false);
    };

    const editor = useCreateBlockNote({
        initialContent: initialContent,
    });

    // Setup slash menu items
    const getCustomSlashMenuItems = useCallback(async (query: string) => {
         const defaultItems = getDefaultReactSlashMenuItems(editor);
         const customItem = {
             title: "Link to Page",
             onItemClick: () => {
                 setEditorRef(editor);
                 setIsLinkPickerOpen(true);
             },
             aliases: ["link", "page"],
             group: "Insert",
             icon: <span>🔗</span>,
             subtext: "Link to another document"
         };

         const allItems = [...defaultItems, customItem];

         return allItems.filter(item =>
             item.title.toLowerCase().includes(query.toLowerCase()) ||
             (item.aliases && item.aliases.some(a => a.toLowerCase().includes(query.toLowerCase())))
         );
    }, [editor]);

    // Use a ref to store current content for save-on-unmount
    const contentRef = React.useRef<any>(initialContent);

    // eslint-disable-next-line react-hooks/exhaustive-deps
    const debouncedOnChange = useMemo(() => debounce(() => {
        onChange(editor.document);
    }, 1000), [editor]);

    // Intercept changes to update ref and trigger debounce
    const handleEditorChange = () => {
        contentRef.current = editor.document;
        debouncedOnChange();
    };

    // Save on unmount
    useEffect(() => {
        return () => {
            if (contentRef.current) {
                // Force save immediately with latest content
                onChange(contentRef.current);
            }
        };
    }, []); // Empty dependency array means run on unmount of component instance

    return (
        <>
            <BlockNoteView
                editor={editor}
                onChange={handleEditorChange}
                theme="light"
                slashMenu={false}
                className="min-h-[500px]"
            >
              <SuggestionMenuController
                triggerCharacter={"/"}
                getItems={getCustomSlashMenuItems}
              />
            </BlockNoteView>

             <SearchModal
                isOpen={isLinkPickerOpen}
                onClose={() => setIsLinkPickerOpen(false)}
                onSelect={insertLink}
            />
        </>
    );
}
