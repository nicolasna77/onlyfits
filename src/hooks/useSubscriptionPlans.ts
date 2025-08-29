import { useState, useCallback, useEffect } from "react"
import { toast } from "sonner"
import { getPlansByCreator, updatePlan, deletePlan } from "@/services/Plan"

interface SubscriptionPlan {
  id: string
  plan: string
  status: string
  seats: number
  metadata?: {
    price?: string
    description?: string
    hasTrial?: string
    trialDays?: string
  }
  createdAt?: string
}

export const useSubscriptionPlans = (userId: string) => {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([])
  const [loading, setLoading] = useState(true)

  const fetchPlans = useCallback(async () => {
    console.log("🔄 fetchPlans called for userId:", userId)
    setLoading(true)
    try {
      console.log("🔍 Fetching plans for userId:", userId)
      const result = await getPlansByCreator(userId)
      console.log("📋 Plans result:", result)

      if (result && "success" in result && result.success) {
        console.log("✅ Raw plans:", result.plans)
        console.log("📋 Plans count from API:", result.plans?.length || 0)
        
        // Log each plan's isActive status
        if (result.plans) {
          result.plans.forEach((plan: Record<string, unknown>, index: number) => {
            console.log(`Plan ${index + 1} - Name: ${plan.name}, isActive: ${plan.isActive}, _id: ${plan._id}`)
          })
        }
        
        const formattedPlans = (result.plans || []).map(
          (plan: Record<string, unknown>) => ({
            id: String(plan._id),
            plan: String(plan.name),
            status: "active",
            seats: Number((plan.limits as Record<string, unknown>)?.seats) || 1,
            metadata: {
              ...(plan.metadata as Record<string, unknown>),
              price: (plan.metadata as Record<string, unknown>)?.price as string,
              description: (plan.metadata as Record<string, unknown>)?.description as string,
              hasTrial: (plan.freeTrial as Record<string, unknown>)?.enabled?.toString(),
              trialDays: (plan.freeTrial as Record<string, unknown>)?.days?.toString(),
            },
            createdAt: plan.createdAt ? String(plan.createdAt) : undefined,
          }),
        )
        console.log("📊 Formatted plans:", formattedPlans)
        console.log("📊 Formatted plans count:", formattedPlans.length)
        setPlans(formattedPlans)
      } else {
        console.error("❌ Plans fetch failed:", result)
        toast.error("Erreur lors du chargement des plans")
      }
    } catch (error) {
      console.error("💥 Plans fetch exception:", error)
      toast.error("Erreur lors du chargement des plans")
    } finally {
      setLoading(false)
    }
  }, [userId])

  const togglePlanStatus = useCallback(async (planId: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus !== "active"
      const result = await updatePlan(planId, { isActive: newStatus })

      if (result && "success" in result && result.success) {
        toast.success("Statut mis à jour")
        fetchPlans()
      } else {
        toast.error(
          result && "error" in result && result.error?.message
            ? Array.isArray(result.error.message)
              ? result.error.message[0]
              : result.error.message
            : "Erreur lors de la mise à jour",
        )
      }
    } catch (error) {
      console.error("Erreur:", error)
      toast.error("Erreur lors de la mise à jour")
    }
  }, [fetchPlans])

  const deletePlanById = useCallback(async (planId: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce plan ?")) {
      return
    }

    try {
      const result = await deletePlan(planId)

      if (result && "success" in result && result.success) {
        toast.success("Plan supprimé")
        fetchPlans()
      } else {
        toast.error(
          result && "error" in result && result.error?.message
            ? Array.isArray(result.error.message)
              ? result.error.message[0]
              : result.error.message
            : "Erreur lors de la suppression",
        )
      }
    } catch (error) {
      console.error("Erreur:", error)
      toast.error("Erreur lors de la suppression")
    }
  }, [fetchPlans])

  useEffect(() => {
    fetchPlans()
  }, [fetchPlans])

  return {
    plans,
    loading,
    fetchPlans,
    togglePlanStatus,
    deletePlanById,
  }
}