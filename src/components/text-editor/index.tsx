"use client"

import { Editor, EditorContent, useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import React, { useCallback, useState } from "react"
import MenuBar from "./menu-bar"
import TextAlign from "@tiptap/extension-text-align"
import Highlight from "@tiptap/extension-highlight"
import Image from "@tiptap/extension-image"
import Youtube from "@tiptap/extension-youtube"
import { Vimeo } from "@fourwaves/tiptap-extension-video"
import Dropcursor from "@tiptap/extension-dropcursor"
import { uploadContentImage } from "@/services/ImageUpload"
import { toast } from "sonner"

interface RichTextEditorProps {
  content: string
  onChange: (content: string) => void
}

export default function RichTextEditor({
  content,
  onChange,
}: RichTextEditorProps) {
  const [isUploadingImage, setIsUploadingImage] = useState(false)
  const handleImageUpload = useCallback(
    async (editorInstance: Editor | null) => {
      const input = document.createElement("input")
      input.type = "file"
      input.accept = "image/*"
      input.onchange = async (event) => {
        const file = (event.target as HTMLInputElement).files?.[0]

        if (file) {
          setIsUploadingImage(true)
          toast.loading("Upload de l'image en cours...")

          try {
            const result = await uploadContentImage(file)

            if ("error" in result) {
              toast.error(result.error.message)
            } else {
              editorInstance
                ?.chain()
                .focus()
                .setImage({ src: result.url })
                .run()
              toast.success("Image uploadée avec succès")
            }
          } catch (error) {
            console.error("Erreur upload:", error)
            toast.error("Erreur lors de l'upload de l'image")
          } finally {
            setIsUploadingImage(false)
            toast.dismiss()
          }
        }
      }
      input.click()
    },
    [],
  )
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        bulletList: {
          HTMLAttributes: {
            class: "list-disc ml-3 text-foreground",
          },
        },
        orderedList: {
          HTMLAttributes: {
            class: "list-decimal ml-3 text-foreground",
          },
        },
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Highlight,
      Image.configure({
        inline: true,
        allowBase64: false,
        HTMLAttributes: {
          class: "max-w-full h-auto m-auto rounded-lg",
        },
      }),
      Youtube.configure({
        width: 640,
        height: 480,
        HTMLAttributes: {
          class: "rounded-lg mx-auto w-full",
        },
      }),
      Vimeo.configure({
        width: 640,
        height: 480,
        HTMLAttributes: {
          class: "rounded-lg",
        },
      }),
      Dropcursor.configure({
        color: "#3b82f6",
        width: 2,
      }),
    ],
    content: content,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "min-h-[156px] border border-border rounded-md bg-background text-foreground py-2 px-3 focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring",
      },
      handleDrop: (view, event, slice, moved) => {
        if (
          !moved &&
          event.dataTransfer &&
          event.dataTransfer.files &&
          event.dataTransfer.files[0]
        ) {
          const file = event.dataTransfer.files[0]

          if (file.type.includes("image/")) {
            // Empêcher le comportement par défaut et traiter l'upload de façon asynchrone
            setIsUploadingImage(true)
            toast.loading("Upload de l'image en cours...")

            uploadContentImage(file)
              .then((result) => {
                if ("error" in result) {
                  toast.error(result.error.message)
                } else {
                  const { selection } = view.state
                  const position = moved
                    ? slice.content.firstChild?.marks.length || 0
                    : selection.anchor
                  editor
                    ?.chain()
                    .focus()
                    .insertContentAt(position, {
                      type: "image",
                      attrs: { src: result.url },
                    })
                    .run()
                  toast.success("Image uploadée avec succès")
                }
              })
              .catch((error) => {
                console.error("Erreur upload:", error)
                toast.error("Erreur lors de l'upload de l'image")
              })
              .finally(() => {
                setIsUploadingImage(false)
                toast.dismiss()
              })

            return true // Retourner true pour indiquer que l'événement est géré
          }
        }

        return false
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML())
    },
  })

  return (
    <div>
      <MenuBar
        editor={editor}
        onImageUpload={() => handleImageUpload(editor)}
        isUploadingImage={isUploadingImage}
      />
      <EditorContent editor={editor} />
    </div>
  )
}
