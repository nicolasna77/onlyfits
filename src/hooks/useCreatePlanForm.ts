import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { z } from "zod"
import { createPlan } from "@/services/Plan"

const PlanSchema = z.object({
  title: z
    .string()
    .min(1, "Titre requis")
    .max(50, "Titre trop long (max 50 caractères)"),
  price: z.number().min(1, "Prix minimum 1€").max(100, "Prix maximum 100€"),
  description: z
    .string()
    .min(10, "Description requise (min 10 caractères)")
    .max(200, "Description trop longue (max 200 caractères)"),
  isActive: z.boolean().default(true),
  hasTrial: z.boolean().default(false),
  trialDays: z.number().min(1, "Minimum 1 jour").max(30, "Maximum 30 jours").default(7),
})

type PlanFormData = z.infer<typeof PlanSchema>

type UseCreatePlanFormProps = {
  onSuccess?: () => void
  onClose?: () => void
}

export const useCreatePlanForm = ({
  onSuccess,
  onClose,
}: UseCreatePlanFormProps) => {
  const [loading, setLoading] = useState(false)
  const form = useForm<PlanFormData>({
    resolver: zodResolver(PlanSchema),
    defaultValues: {
      title: "",
      price: 5,
      description: "",
      isActive: true,
      hasTrial: false,
      trialDays: 7,
    },
  })
  const onSubmit = async (data: PlanFormData) => {
    setLoading(true)

    try {
      const planData = {
        name: data.title,
        price: data.price,
        description: data.description,
        group: "creator_plans",
        freeTrialDays: data.hasTrial ? data.trialDays : undefined,
        metadata: {
          price: data.price.toString(),
          description: data.description,
          hasTrial: data.hasTrial.toString(),
          trialDays: data.trialDays.toString(),
        },
      }
      const result = await createPlan(planData)

      if ("error" in result && result.error) {
        const errorMessage = Array.isArray(result.error.message) 
          ? result.error.message.join(", ")
          : result.error.message
        toast.error(errorMessage)

        return
      }

      if (result.success) {
        toast.success("Plan d'abonnement créé avec succès !")
        form.reset()
        onClose?.()
        onSuccess?.()
      }
    } catch (error) {
      console.error("Erreur lors de la création:", error)
      toast.error("Une erreur est survenue")
    } finally {
      setLoading(false)
    }
  }

  return {
    form,
    loading,
    onSubmit,
  }
}

export type { PlanFormData }
