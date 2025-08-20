import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Heading1,
  Heading2,
  Heading3,
  Highlighter,
  Image as ImageIcon,
  Italic,
  List,
  ListOrdered,
  Strikethrough,
  Video,
} from "lucide-react"
import { Toggle } from "../ui/toggle"
import { Button } from "../ui/button"
import { Editor } from "@tiptap/react"
import { useState } from "react"

interface MenuBarProps {
  editor: Editor | null
  onImageUpload?: () => void
  isUploadingImage?: boolean
}

export default function MenuBar({
  editor,
  onImageUpload,
  isUploadingImage,
}: MenuBarProps) {
  const [showVideoInput, setShowVideoInput] = useState(false)
  const [videoUrl, setVideoUrl] = useState("")

  if (!editor) {
    return null
  }

  const handleVideoEmbed = () => {
    if (videoUrl) {
      if (videoUrl.includes("youtube.com") || videoUrl.includes("youtu.be")) {
        editor.chain().focus().setYoutubeVideo({ src: videoUrl }).run()
      } else if (videoUrl.includes("vimeo.com")) {
        editor.chain().focus().setVimeoVideo({ src: videoUrl }).run()
      }
      setVideoUrl("")
      setShowVideoInput(false)
    }
  }

  const formatOptions = [
    {
      icon: <Bold className="size-4" />,
      onClick: () => editor.chain().focus().toggleBold().run(),
      pressed: editor.isActive("bold"),
    },
    {
      icon: <Italic className="size-4" />,
      onClick: () => editor.chain().focus().toggleItalic().run(),
      pressed: editor.isActive("italic"),
    },
    {
      icon: <Strikethrough className="size-4" />,
      onClick: () => editor.chain().focus().toggleStrike().run(),
      pressed: editor.isActive("strike"),
    },
    {
      icon: <Highlighter className="size-4" />,
      onClick: () => editor.chain().focus().toggleHighlight().run(),
      pressed: editor.isActive("highlight"),
    },
  ]

  const headingOptions = [
    {
      icon: <Heading1 className="size-4" />,
      onClick: () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
      pressed: editor.isActive("heading", { level: 1 }),
    },
    {
      icon: <Heading2 className="size-4" />,
      onClick: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
      pressed: editor.isActive("heading", { level: 2 }),
    },
    {
      icon: <Heading3 className="size-4" />,
      onClick: () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
      pressed: editor.isActive("heading", { level: 3 }),
    },
  ]

  const alignOptions = [
    {
      icon: <AlignLeft className="size-4" />,
      onClick: () => editor.chain().focus().setTextAlign("left").run(),
      pressed: editor.isActive({ textAlign: "left" }),
    },
    {
      icon: <AlignCenter className="size-4" />,
      onClick: () => editor.chain().focus().setTextAlign("center").run(),
      pressed: editor.isActive({ textAlign: "center" }),
    },
    {
      icon: <AlignRight className="size-4" />,
      onClick: () => editor.chain().focus().setTextAlign("right").run(),
      pressed: editor.isActive({ textAlign: "right" }),
    },
  ]

  const listOptions = [
    {
      icon: <List className="size-4" />,
      onClick: () => editor.chain().focus().toggleBulletList().run(),
      pressed: editor.isActive("bulletList"),
    },
    {
      icon: <ListOrdered className="size-4" />,
      onClick: () => editor.chain().focus().toggleOrderedList().run(),
      pressed: editor.isActive("orderedList"),
    },
  ]

  return (
    <div className="border border-border rounded-md p-1 mb-1 bg-background z-50">
      {/* Tous les outils en petit sur une ligne */}
      <div className="flex flex-wrap items-center gap-1">
        {/* Titres */}
        {headingOptions.map((option, index) => (
          <Toggle
            key={`heading-${index}`}
            pressed={option.pressed}
            onPressedChange={option.onClick}
            size="sm"
            className="h-8 w-8 p-0"
          >
            {option.icon}
          </Toggle>
        ))}

        <div className="w-px h-6 bg-border mx-1" />

        {/* Formatage */}
        {formatOptions.map((option, index) => (
          <Toggle
            key={`format-${index}`}
            pressed={option.pressed}
            onPressedChange={option.onClick}
            size="sm"
            className="h-8 w-8 p-0"
          >
            {option.icon}
          </Toggle>
        ))}

        <div className="w-px h-6 bg-border mx-1" />

        {/* Alignement */}
        {alignOptions.map((option, index) => (
          <Toggle
            key={`align-${index}`}
            pressed={option.pressed}
            onPressedChange={option.onClick}
            size="sm"
            className="h-8 w-8 p-0"
          >
            {option.icon}
          </Toggle>
        ))}

        <div className="w-px h-6 bg-border mx-1" />

        {/* Listes */}
        {listOptions.map((option, index) => (
          <Toggle
            key={`list-${index}`}
            pressed={option.pressed}
            onPressedChange={option.onClick}
            size="sm"
            className="h-8 w-8 p-0"
          >
            {option.icon}
          </Toggle>
        ))}

        <div className="w-px h-6 bg-border mx-1" />

        {/* Média */}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onImageUpload}
          disabled={isUploadingImage}
          className="h-8 w-8 p-0"
        >
          <ImageIcon className="size-4" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setShowVideoInput(!showVideoInput)}
          className="h-8 w-8 p-0"
        >
          <Video className="size-4" />
        </Button>
      </div>

      {/* Zone d'input vidéo */}
      {showVideoInput && (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2 border border-border rounded-md bg-background">
          <input
            type="text"
            placeholder="YouTube ou Vimeo URL"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            className="flex-1 px-2 py-1 text-sm border border-border rounded min-w-0 bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleVideoEmbed()
              }
            }}
          />
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              onClick={handleVideoEmbed}
              className="px-3 text-xs"
            >
              Ajouter
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setShowVideoInput(false)
                setVideoUrl("")
              }}
              className="px-2 text-xs"
            >
              ✕
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
