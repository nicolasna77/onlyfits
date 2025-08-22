"use client"

import { Button } from "@/components/ui/button"
import DialogForm from "@/components/ui/dialog-form"
import { Trash2 } from "lucide-react"
import { useState } from "react"

interface DeletePlanProps {
  planId: string
  planName: string
  onDelete?: (planId: string) => void
}

export default function DeletePlan({
  planId,
  planName,
  onDelete,
}: DeletePlanProps) {
  const [loading, setLoading] = useState(false)
  const handleDelete = async () => {
    setLoading(true)

    try {
      await onDelete?.(planId)
    } catch (error) {
      console.error("Erreur lors de la suppression:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <DialogForm
      trigger={
        <Button variant="outline" size="sm" className="w-full sm:w-auto">
          <Trash2 className="size-4" />
          <span className="ml-2 sm:hidden">Supprimer</span>
        </Button>
      }
      title="Supprimer le plan"
      description={`Êtes-vous sûr de vouloir supprimer le plan "${planName}" ? Cette action est irréversible.`}
      maxWidth="sm"
      onSubmit={handleDelete}
      loading={loading}
      submitText="Supprimer"
      cancelText="Annuler"
    >
      {() => (
        <div className="px-6 pt-4 pb-6">
          <p className="text-sm text-muted-foreground">
            Tous les abonnements associés à ce plan seront également annulés.
          </p>
        </div>
      )}
    </DialogForm>
  )
}
