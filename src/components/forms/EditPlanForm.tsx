"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { useState, forwardRef, useImperativeHandle } from "react"
import { toast } from "sonner"
import { updatePlan } from "@/services/Plan"

interface SubscriptionPlan {
  id: string
  plan: string
  name?: string
  status: string
  seats?: number
  price?: string
  description?: string
  metadata?: {
    price?: string
    description?: string
    hasTrial?: string
    trialDays?: string
  }
  createdAt?: string
}

interface EditPlanFormProps {
  plan: SubscriptionPlan
  onSuccess?: () => void
  onClose?: () => void
}

export interface EditPlanFormRef {
  handleSubmit: () => Promise<void>
  loading: boolean
}

const EditPlanForm = forwardRef<EditPlanFormRef, EditPlanFormProps>(
  ({ plan, onSuccess, onClose }, ref) => {
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
      name: plan.plan || plan.name || "",
      price: plan.metadata?.price || plan.price || "",
      description: plan.metadata?.description || plan.description || "",
      hasTrial: plan.metadata?.hasTrial === "true",
      trialDays: plan.metadata?.trialDays || "7",
      isActive: plan.status === "active",
    })
    const handleSubmit = async () => {
      if (!formData.name.trim()) {
        toast.error("Le nom du plan est obligatoire")

        
return
      }

      if (!formData.price.trim()) {
        toast.error("Le prix est obligatoire")

        
return
      }

      const price = parseFloat(formData.price)

      if (isNaN(price) || price <= 0) {
        toast.error("Le prix doit être un nombre positif")

        
return
      }

      if (formData.hasTrial) {
        const trialDays = parseInt(formData.trialDays)

        if (isNaN(trialDays) || trialDays <= 0) {
          toast.error("Le nombre de jours d'essai doit être un nombre positif")

          
return
        }
      }

      setLoading(true)

      try {
        console.log("🔄 EditPlanForm - plan.metadata:", plan.metadata)
        const updateData = {
          name: formData.name.trim(),
          isActive: formData.isActive,
          metadata: {
            ...plan.metadata,
            price: formData.price.trim(),
            description: formData.description.trim(),
            hasTrial: formData.hasTrial.toString(),
            trialDays: formData.trialDays,
          },
          freeTrial: {
            enabled: formData.hasTrial,
            days: formData.hasTrial ? parseInt(formData.trialDays) : 0,
          },
        }
        console.log("🔄 EditPlanForm - updateData.metadata:", updateData.metadata)

        const result = await updatePlan(plan.id, updateData)

        if (result && "success" in result && result.success) {
          console.log("✅ Plan mis à jour avec succès, calling onSuccess...")
          toast.success("Plan mis à jour avec succès")
          console.log("🔄 Calling onSuccess callback...")
          onSuccess?.()
          console.log("🔄 Calling onClose callback...")
          onClose?.()
        } else {
          const errorMessage = 
            result && "error" in result && result.error?.message
              ? Array.isArray(result.error.message)
                ? result.error.message[0]
                : result.error.message
              : "Erreur lors de la mise à jour du plan"
          
          toast.error(errorMessage)
        }
      } catch (error) {
        console.error("Erreur:", error)
        toast.error("Erreur lors de la mise à jour du plan")
      } finally {
        setLoading(false)
      }
    }

    useImperativeHandle(ref, () => ({
      handleSubmit,
      loading,
    }))

    return (
      <div className="space-y-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nom du plan *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder="Ex: Plan Premium"
              disabled={loading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="price">Prix mensuel (€) *</Label>
            <Input
              id="price"
              type="number"
              step="0.01"
              min="0"
              value={formData.price}
              onChange={(e) =>
                setFormData({ ...formData, price: e.target.value })
              }
              placeholder="9.99"
              disabled={loading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Décrivez les avantages de ce plan..."
              rows={3}
              disabled={loading}
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Switch
                id="isActive"
                checked={formData.isActive}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, isActive: checked })
                }
                disabled={loading}
              />
              <Label htmlFor="isActive">Plan actif</Label>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="hasTrial"
                checked={formData.hasTrial}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, hasTrial: checked })
                }
                disabled={loading}
              />
              <Label htmlFor="hasTrial">Offrir une période d'essai gratuite</Label>
            </div>

            {formData.hasTrial && (
              <div className="ml-6 space-y-2">
                <Label htmlFor="trialDays">Durée de l'essai (jours)</Label>
                <Input
                  id="trialDays"
                  type="number"
                  min="1"
                  max="30"
                  value={formData.trialDays}
                  onChange={(e) =>
                    setFormData({ ...formData, trialDays: e.target.value })
                  }
                  disabled={loading}
                />
              </div>
            )}
          </div>
        </div>

        <div className="text-xs text-muted-foreground">
          * Champs obligatoires
        </div>
      </div>
    )
  }
)

EditPlanForm.displayName = "EditPlanForm"

export default EditPlanForm