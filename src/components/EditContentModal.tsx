"use client"

import { useState, useTransition } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import Tiptap from "@/components/Tiptap"
import { updateContent } from "@/services/Content"
import { useRouter } from "next/navigation"

type EditContentModalProps = {
  isOpen: boolean
  onClose: () => void
  contentId: string
  currentContent: string
  onContentUpdate?: (newContent: string) => void
}

const EditContentModal = ({ 
  isOpen, 
  onClose, 
  contentId, 
  currentContent, 
  onContentUpdate 
}: EditContentModalProps) => {
  const [content, setContent] = useState(currentContent)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  const handleSave = () => {
    if (!content.trim()) {
      alert("Le contenu ne peut pas être vide")
      return
    }

    startTransition(async () => {
      try {
        // Optimistic update
        onContentUpdate?.(content)
        onClose()

        const result = await updateContent(contentId, content)
        
        if (result && "error" in result) {
          console.error("Update failed:", result.error.message)
          // Revert optimistic update on failure
          onContentUpdate?.(currentContent)
          alert("Erreur lors de la mise à jour du contenu")
        } else {
          // Success - refresh to get updated data
          router.refresh()
        }
      } catch (error) {
        console.error("Error updating content:", error)
        // Revert optimistic update on error
        onContentUpdate?.(currentContent)
        alert("Erreur lors de la mise à jour du contenu")
      }
    })
  }

  const handleCancel = () => {
    setContent(currentContent)
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Modifier le contenu</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="border rounded-lg">
            <Tiptap
              content={content}
              onChange={setContent}
              placeholder="Modifiez votre contenu..."
              disabled={isPending}
              className="min-h-[200px]"
            />
          </div>
          
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={isPending}
            >
              Annuler
            </Button>
            <Button
              type="button"
              onClick={handleSave}
              disabled={isPending || !content.trim() || content === currentContent}
            >
              {isPending ? "Enregistrement..." : "Enregistrer"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default EditContentModal