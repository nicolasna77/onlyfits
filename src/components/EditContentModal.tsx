"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import * as ContentController from "@/server/controller/content.controller"
import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { toast } from "sonner"
import RichTextEditor from "./editor"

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
  onContentUpdate,
}: EditContentModalProps) => {
  const [content, setContent] = useState(currentContent)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()
  const handleSave = () => {
    if (!content.trim()) {
      toast.error("Le contenu ne peut pas être vide")

      return
    }

    startTransition(async () => {
      try {
        console.log("🚀 Starting content update for ID:", contentId)
        console.log("📝 New content:", `${content.substring(0, 100)}...`)

        // Show loading state
        toast.loading("Mise à jour du contenu...")

        const result = await ContentController.updateContent({
          contentId,
          description: content,
        })

        console.log("📊 Update result:", result)

        if (result && "error" in result) {
          console.error("❌ Update failed:", result.error)
          toast.error(`Erreur: ${result.error.message}`)

          return
        }

        if (result && "success" in result && result.success) {
          console.log("✅ Update successful")
          // Optimistic update
          onContentUpdate?.(content)
          onClose()
          toast.success("Contenu mis à jour avec succès")
          router.refresh()
        } else {
          console.error("❌ Unexpected result format:", result)
          toast.error("Réponse inattendue du serveur")
        }
      } catch (error) {
        console.error("💥 Error updating content:", error)
        toast.error("Erreur lors de la mise à jour du contenu")
      } finally {
        toast.dismiss()
      }
    })
  }
  const handleCancel = () => {
    setContent(currentContent)
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className=" max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Modifier le contenu</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <RichTextEditor content={currentContent} onChange={setContent} />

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
              disabled={
                isPending || !content.trim() || content === currentContent
              }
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
