import React, { useRef, forwardRef, useImperativeHandle, useEffect, useCallback, memo } from 'react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';

const RichTextEditor = memo(forwardRef(({ value, onChange }, ref) => {
  const quillRef = useRef(null);
  const containerRef = useRef(null);
  const isInternalChange = useRef(false);
  const selectionRef = useRef(null);

  // Expose getEditorRoot for PDF generation
  useImperativeHandle(ref, () => ({
    getEditorRoot: () => {
      try {
        return quillRef.current?.getEditor()?.root;
      } catch {
        return null;
      }
    }
  }));

  // AGGRESSIVELY KILL ALL SCROLL BEHAVIOR
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!quillRef.current) return;

      const quill = quillRef.current.getEditor();
      if (!quill) return;

      // Kill scroll selection into view
      quill.scrollSelectionIntoView = () => {};

      // Kill the root scroll behavior
      if (quill.root) {
        const originalScrollIntoView = quill.root.scrollIntoView?.bind(quill.root);
        quill.root.scrollIntoView = () => {};
        
        // Prevent scroll from focus events
        const stopScroll = (e) => {
          e.stopPropagation();
        };

        quill.root.addEventListener('focus', stopScroll, true);
        quill.root.addEventListener('click', stopScroll, true);

        return () => {
          quill.root.removeEventListener('focus', stopScroll, true);
          quill.root.removeEventListener('click', stopScroll, true);
          if (originalScrollIntoView) {
            quill.root.scrollIntoView = originalScrollIntoView;
          }
        };
      }

      // Kill scroll on the ql-editor class
      const editorEl = document.querySelector('.ql-editor');
      if (editorEl) {
        const originalScroll = editorEl.scrollIntoView?.bind(editorEl);
        editorEl.scrollIntoView = () => {};
        
        // Block any scroll-related events
        const blockScroll = (e) => {
          if (e.type === 'scroll' && e.target === editorEl) {
            // Allow normal scrolling but prevent programmatic scroll
          }
        };

        editorEl.addEventListener('scroll', blockScroll, { passive: true });

        return () => {
          editorEl.removeEventListener('scroll', blockScroll);
          if (originalScroll) {
            editorEl.scrollIntoView = originalScroll;
          }
        };
      }
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  // PREVENT PAGE SCROLL ON TYPING
  useEffect(() => {
    const preventScrollOnKey = (e) => {
      // Don't interfere with normal scroll behavior
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'PageUp' || e.key === 'PageDown') {
        return;
      }

      // For typing keys, prevent any page scroll
      if (e.key.length === 1 || e.key === 'Enter' || e.key === 'Backspace' || e.key === 'Delete' || e.key === 'Tab') {
        const activeEl = document.activeElement;
        if (activeEl && (activeEl.closest('.ql-editor') || activeEl.closest('.ql-container'))) {
          // Save scroll position before the event
          const scrollY = window.scrollY;
          const scrollX = window.scrollX;
          
          // Restore scroll position after the event
          requestAnimationFrame(() => {
            window.scrollTo(scrollX, scrollY);
          });
        }
      }
    };

    document.addEventListener('keydown', preventScrollOnKey, true);
    return () => document.removeEventListener('keydown', preventScrollOnKey, true);
  }, []);

  // STABLE onChange THAT PREVENTS SCROLL
  const handleChange = useCallback((content, delta, source, editor) => {
    // Save current scroll position
    const scrollY = window.scrollY;
    const scrollX = window.scrollX;

    // Save cursor position
    if (editor) {
      const sel = editor.getSelection();
      if (sel) {
        selectionRef.current = sel;
      }
    }

    // Mark as internal change
    isInternalChange.current = true;

    // Call parent onChange
    if (onChange) {
      onChange(content);
    }

    // Restore scroll position after React re-renders
    requestAnimationFrame(() => {
      window.scrollTo(scrollX, scrollY);
      
      // Also restore selection position
      setTimeout(() => {
        if (quillRef.current && selectionRef.current) {
          try {
            quillRef.current.getEditor().setSelection(selectionRef.current.index, selectionRef.current.length, 'silent');
          } catch {
            // Ignore errors
          }
        }
      }, 0);
    });

    // Reset internal change flag
    setTimeout(() => {
      isInternalChange.current = false;
    }, 50);
  }, [onChange]);

  // PREVENT SCROLL ON VALUE UPDATE FROM PARENT
  useEffect(() => {
    if (isInternalChange.current) return;

    const scrollY = window.scrollY;
    const scrollX = window.scrollX;

    requestAnimationFrame(() => {
      window.scrollTo(scrollX, scrollY);
    });
  }, [value]);

  // Image handler with compression
  const imageHandler = useCallback(() => {
    const input = document.createElement('input');
    input.setAttribute('type', 'file');
    input.setAttribute('accept', 'image/*');
    input.click();

    input.onchange = async () => {
      const file = input.files[0];
      if (!file) return;

      // Save scroll position
      const scrollY = window.scrollY;
      const scrollX = window.scrollX;

      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const img = new Image();
        img.src = reader.result;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 800;
          const scale = Math.min(1, MAX_WIDTH / img.width);
          canvas.width = MAX_WIDTH;
          canvas.height = img.height * scale;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.5);
          
          try {
            const quill = quillRef.current.getEditor();
            const range = quill.getSelection(true);
            quill.insertEmbed(range.index, 'image', compressedBase64);
            quill.setSelection(range.index + 1, 'silent');
          } catch {
            // Handle error silently
          }

          // Restore scroll position
          requestAnimationFrame(() => {
            window.scrollTo(scrollX, scrollY);
          });
        };
      };
    };
  }, []);

  const modules = {
    toolbar: {
      container: [
        [{ 'header': [1, 2, 3, false] }],
        ['bold', 'italic', 'underline', 'strike'],
        [{ 'color': [] }, { 'background': [] }],
        [{ 'list': 'ordered' }, { 'list': 'bullet' }],
        [{ 'align': [] }],
        ['link', 'image'],
        ['clean']
      ],
      handlers: { image: imageHandler }
    },
    // ADDITIONAL: Disable scroll behavior in clipboard module
    clipboard: {
      matchVisual: false
    }
  };

  const formats = ['header', 'bold', 'italic', 'underline', 'strike', 'color', 'background', 'list', 'align', 'link', 'image'];

  return (
    <div 
      ref={containerRef}
      style={{ 
        marginBottom: '16px', 
        border: '2px solid #e2e8f0', 
        borderRadius: 10, 
        overflow: 'hidden', 
        background: 'white',
        position: 'relative'
      }}
      onClick={(e) => e.stopPropagation()}
      onScroll={(e) => e.stopPropagation()}
    >
      {/* Override Quill's default scrolling styles */}
      <style>{`
        .ql-editor {
          min-height: 150px;
          max-height: 300px;
          overflow-y: auto;
          scroll-behavior: auto !important;
        }
        .ql-container {
          font-size: 14px;
          font-family: inherit;
        }
        .ql-toolbar.ql-snow {
          border: none !important;
          border-bottom: 1px solid #e2e8f0 !important;
          background: #f8fafc;
        }
        .ql-container.ql-snow {
          border: none !important;
        }
        /* Prevent any scroll-into-view animations */
        .ql-editor * {
          scroll-behavior: auto !important;
        }
      `}</style>
      <ReactQuill
        ref={quillRef}
        theme="snow"
        value={value || ''}
        onChange={handleChange}
        modules={modules}
        formats={formats}
        placeholder="Write your content here..."
        scrollingContainer="null"
      />
    </div>
  );
}), (prevProps, nextProps) => {
  // Custom comparison to prevent unnecessary re-renders
  return prevProps.value === nextProps.value;
});

RichTextEditor.displayName = 'RichTextEditor';

export default RichTextEditor;