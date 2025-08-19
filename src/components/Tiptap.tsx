"use client"

import { useEditor, EditorContent } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import Image from "@tiptap/extension-image"
import Youtube from "@tiptap/extension-youtube"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Bold,
  Italic,
  List,
  ListOrdered,
  Quote,
  Code,
  Undo,
  Redo,
  ImageIcon,
  Video,
} from "lucide-react"
import { useRef, useState } from "react"

interface TiptapProps {
  content?: string
  onChange?: (content: string) => void
  placeholder?: string
  disabled?: boolean
  className?: string
}

const Tiptap = ({
  content = "",
  onChange,
  placeholder = "Quoi de neuf ?",
  disabled = false,
  className = "",
}: TiptapProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [showVideoDialog, setShowVideoDialog] = useState(false)
  const [videoUrl, setVideoUrl] = useState("")

  const editor = useEditor({
    extensions: [
      StarterKit,
      Image.configure({
        inline: true,
        allowBase64: true,
      }),
      Youtube.configure({
        controls: false,
        nocookie: false,
      }),
    ],
    content,
    injectCSS: true,
    autofocus: true,
    editable: true,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML()
      onChange?.(html)
    },
    editorProps: {
      attributes: {
        class: `tiptap-editor ${className}`,
        "data-placeholder": placeholder,
      },
    },
  })

  const handleImageUpload = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file && editor) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result as string
        if (result) {
          editor.chain().focus().setImage({ src: result }).run()
        }
      }
      reader.readAsDataURL(file)
    }
  }

  const handleVideoSubmit = () => {
    if (videoUrl.trim() && editor) {
      editor.commands.setYoutubeVideo({
        src: videoUrl,
        width: 640,
        height: 480,
      })
      setVideoUrl("")
      setShowVideoDialog(false)
    }
  }

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault()
  }

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault()
    const files = Array.from(event.dataTransfer.files)

    files.forEach((file) => {
      if (file.type.startsWith("image/") && editor) {
        const reader = new FileReader()
        reader.onload = (e) => {
          const result = e.target?.result as string
          if (result) {
            editor.chain().focus().setImage({ src: result }).run()
          }
        }
        reader.readAsDataURL(file)
      }
    })
  }

  if (!editor) {
    return null
  }

  return (
    <div
      className="min-h-[120px] border border-border rounded-lg bg-background text-base overflow-hidden"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {/* Toolbar */}
      <div className="flex items-center gap-1 p-2 border-b border-border bg-muted/30">
        <Button
          type="button"
          variant={editor.isActive("bold") ? "default" : "ghost"}
          size="sm"
          onClick={() => editor.chain().focus().toggleBold().run()}
          disabled={disabled}
          className="h-8 w-8 p-0"
        >
          <Bold className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          variant={editor.isActive("italic") ? "default" : "ghost"}
          size="sm"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          disabled={disabled}
          className="h-8 w-8 p-0"
        >
          <Italic className="h-4 w-4" />
        </Button>

        <div className="w-px h-6 bg-border mx-1" />

        <Button
          type="button"
          variant={editor.isActive("bulletList") ? "default" : "ghost"}
          size="sm"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          disabled={disabled}
          className="h-8 w-8 p-0"
        >
          <List className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          variant={editor.isActive("orderedList") ? "default" : "ghost"}
          size="sm"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          disabled={disabled}
          className="h-8 w-8 p-0"
        >
          <ListOrdered className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          variant={editor.isActive("blockquote") ? "default" : "ghost"}
          size="sm"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          disabled={disabled}
          className="h-8 w-8 p-0"
        >
          <Quote className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          variant={editor.isActive("code") ? "default" : "ghost"}
          size="sm"
          onClick={() => editor.chain().focus().toggleCode().run()}
          disabled={disabled}
          className="h-8 w-8 p-0"
        >
          <Code className="h-4 w-4" />
        </Button>

        <div className="w-px h-6 bg-border mx-1" />

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={disabled || !editor.can().undo()}
          className="h-8 w-8 p-0 disabled:opacity-50"
        >
          <Undo className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={disabled || !editor.can().redo()}
          className="h-8 w-8 p-0 disabled:opacity-50"
        >
          <Redo className="h-4 w-4" />
        </Button>

        <div className="w-px h-6 bg-border mx-1" />

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleImageUpload}
          disabled={disabled}
          className="h-8 w-8 p-0"
        >
          <ImageIcon className="h-4 w-4" />
        </Button>

        <Dialog open={showVideoDialog} onOpenChange={setShowVideoDialog}>
          <DialogTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={disabled}
              className="h-8 w-8 p-0"
            >
              <Video className="h-4 w-4" />
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Ajouter une vidéo YouTube</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Input
                placeholder="https://youtube.com/watch?v=..."
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleVideoSubmit()
                  }
                }}
              />
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowVideoDialog(false)}
                >
                  Annuler
                </Button>
                <Button
                  type="button"
                  onClick={handleVideoSubmit}
                  disabled={!videoUrl.trim()}
                >
                  Ajouter
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative px-3 py-2">
        <EditorContent editor={editor} />
      </div>

      {/* Input file caché */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      <style jsx global>{`
        .tiptap-editor {
          outline: none !important;
          min-height: 120px;
          padding: 0;
          color: hsl(var(--foreground));
          background: transparent;
          border: none;
        }

        .tiptap-editor p.is-editor-empty:first-child::before {
          color: hsl(var(--muted-foreground));
          content: attr(data-placeholder);
          float: left;
          height: 0;
          pointer-events: none;
        }

        .tiptap-editor strong {
          font-weight: 600;
        }

        .tiptap-editor em {
          font-style: italic;
        }

        .tiptap-editor ul,
        .tiptap-editor ol {
          padding-left: 1.25rem;
          margin: 0.5rem 0;
        }

        .tiptap-editor ul li {
          list-style-type: disc;
        }

        .tiptap-editor ol li {
          list-style-type: decimal;
        }

        .tiptap-editor blockquote {
          border-left: 4px solid hsl(var(--border));
          padding-left: 1rem;
          margin: 1rem 0;
          color: hsl(var(--muted-foreground));
          font-style: italic;
        }

        .tiptap-editor code {
          background-color: hsl(var(--muted));
          border-radius: 0.25rem;
          padding: 0.125rem 0.375rem;
          font-size: 0.875rem;
          font-family:
            ui-monospace, SFMono-Regular, "SF Mono", Consolas,
            "Liberation Mono", Menlo, monospace;
        }

        .tiptap-editor pre {
          background-color: hsl(var(--muted));
          border-radius: 0.5rem;
          padding: 1rem;
          overflow-x: auto;
          margin: 1rem 0;
        }

        .tiptap-editor pre code {
          background: transparent;
          padding: 0;
          font-size: 0.875rem;
        }

        .tiptap-editor img {
          max-width: 100%;
          height: auto;
          border-radius: 0.5rem;
          margin: 1rem 0;
          border: 1px solid hsl(var(--border));
        }

        .tiptap-editor .youtube-video {
          max-width: 100%;
          margin: 1rem 0;
          border-radius: 0.5rem;
          overflow: hidden;
          border: 1px solid hsl(var(--border));
        }

        .tiptap-editor .youtube-video iframe {
          width: 100%;
          aspect-ratio: 16/9;
        }

        .tiptap-editor p {
          margin: 0.5rem 0;
          line-height: 1.625;
        }

        .tiptap-editor h1 {
          font-size: 1.5rem;
          font-weight: 700;
          margin: 1rem 0;
        }

        .tiptap-editor h2 {
          font-size: 1.25rem;
          font-weight: 700;
          margin: 0.75rem 0;
        }

        .tiptap-editor h3 {
          font-size: 1.125rem;
          font-weight: 700;
          margin: 0.5rem 0;
        }
      `}</style>
    </div>
  )
}

export default Tiptap
