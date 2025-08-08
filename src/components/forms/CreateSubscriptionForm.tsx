"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { createPlan } from "@/services/Plan"
import { zodResolver } from "@hookform/resolvers/zod"
import { Crown, Euro, Heart, Plus, Star, Users, Zap } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

const subscriptionSchema = z.object({
  plan: z.enum(["fan", "supporter", "vip"], {
    required_error: "Veuillez sélectionner un plan",
  }),
  price: z
    .number()
    .min(0.99, "Prix minimum 0.99€")
    .max(999, "Prix maximum 999€"),
  description: z
    .string()
    .min(10, "Description requise (min 10 caractères)")
    .max(500, "Description trop longue"),
  seats: z
    .number()
    .min(1, "Au moins 1 siège requis")
    .max(1000, "Maximum 1000 sièges"),
  hasTrial: z.boolean(),
  trialDays: z.number().min(1).max(30).optional(),
  isActive: z.boolean(),
})

type SubscriptionFormData = z.infer<typeof subscriptionSchema>

interface CreateSubscriptionFormProps {
  userId?: string
  onSuccess?: () => void
}

export default function CreateSubscriptionForm({
  userId,
  onSuccess,
}: CreateSubscriptionFormProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const form = useForm<SubscriptionFormData>({
    resolver: zodResolver(subscriptionSchema),
    defaultValues: {
      plan: "fan",
      price: 4.99,
      description: "",
      seats: 100,
      hasTrial: false,
      trialDays: 7,
      isActive: true,
    },
  })

  const watchHasTrial = form.watch("hasTrial")

  const onSubmit = async (data: SubscriptionFormData) => {
    setLoading(true)
    try {
      const planData = {
        name: `${data.plan.charAt(0).toUpperCase() + data.plan.slice(1)} - ${data.description.split(" ").slice(0, 3).join(" ")}`,
        price: data.price,
        description: data.description,
        group: "creator_plans",
        freeTrialDays: data.hasTrial ? data.trialDays : undefined,
        limits: {
          seats: data.seats,
        },
        metadata: {
          planType: data.plan,
          isActive: data.isActive.toString(),
        },
      }

      const result = await createPlan(planData)

      if ("error" in result && result.error) {
        toast.error(result.error.message.join(", "))
        return
      }

      if (result.success) {
        toast.success("Plan d&apos;abonnement créé avec succès !")
        form.reset()
        setOpen(false)
        onSuccess?.()
      }
    } catch (error) {
      console.error("Erreur lors de la création:", error)
      toast.error("Une erreur est survenue")
    } finally {
      setLoading(false)
    }
  }

  const getPlanConfig = (plan: string) => {
    const configs = {
      fan: {
        label: "Fan - Niveau de base",
        icon: <Heart className="size-4 text-pink-500" />,
        description: "Pour vos fans les plus fidèles",
        defaultPrice: 4.99,
        defaultDescription:
          "Accès aux contenus exclusifs, commentaires prioritaires, et plus !",
      },
      supporter: {
        label: "Supporter - Niveau intermédiaire",
        icon: <Star className="size-4 text-yellow-500" />,
        description: "Pour vos supporters engagés",
        defaultPrice: 9.99,
        defaultDescription:
          "Tout du plan Fan + contenus premium, accès anticipé, et support direct !",
      },
      vip: {
        label: "VIP - Niveau premium",
        icon: <Crown className="size-4 text-purple-500" />,
        description: "Pour vos fans VIP",
        defaultPrice: 19.99,
        defaultDescription:
          "Tout du plan Supporter + contenus ultra-exclusifs, sessions privées, et statut VIP !",
      },
    }
    return configs[plan as keyof typeof configs] || configs.fan
  }

  const handlePlanChange = (plan: string) => {
    const config = getPlanConfig(plan)
    form.setValue("plan", plan as "fan" | "supporter" | "vip")
    form.setValue("price", config.defaultPrice)
    form.setValue("description", config.defaultDescription)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70">
          <Plus className="size-4" />
          Ajouter un plan
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Crown className="size-5 text-primary" />
            {userId
              ? "Créer votre plan d&apos;abonnement"
              : "Créer un plan d&apos;abonnement"}
          </DialogTitle>
          <DialogDescription>
            {userId
              ? "Définissez votre plan d&apos;abonnement pour monétiser votre contenu"
              : "Créez un plan d&apos;abonnement pour un créateur"}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Plan avec configuration automatique */}
            <FormField
              control={form.control}
              name="plan"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Type de plan</FormLabel>
                  <Select
                    onValueChange={(value) => {
                      field.onChange(value)
                      handlePlanChange(value)
                    }}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner un plan" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {["fan", "supporter", "vip"].map((plan) => {
                        const config = getPlanConfig(plan)
                        return (
                          <SelectItem key={plan} value={plan}>
                            <div className="flex items-center gap-2">
                              {config.icon}
                              <div>
                                <div className="font-medium">
                                  {config.label}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {config.description}
                                </div>
                              </div>
                            </div>
                          </SelectItem>
                        )
                      })}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Prix */}
            <FormField
              control={form.control}
              name="price"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <Euro className="size-4" />
                    Prix mensuel (€)
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={0}
                      step={0.01}
                      placeholder="9.99"
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormDescription>
                    Prix en euros par mois pour vos abonnés
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Description */}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description du plan</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Décrivez ce que vos abonnés recevront..."
                      className="min-h-[80px]"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Expliquez les avantages et exclusivités de ce plan
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Sièges */}
            <FormField
              control={form.control}
              name="seats"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <Users className="size-4" />
                    Limite d&apos;abonnés
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={1}
                      max={1000}
                      placeholder="100"
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormDescription>
                    Nombre maximum d&apos;abonnés autorisés (0 = illimité)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Période d'essai */}
            <FormField
              control={form.control}
              name="hasTrial"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base flex items-center gap-2">
                      <Zap className="size-4" />
                      Période d&apos;essai
                    </FormLabel>
                    <FormDescription>
                      Offrir une période d&apos;essai gratuite
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            {watchHasTrial && (
              <FormField
                control={form.control}
                name="trialDays"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Durée de l&apos;essai (jours)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={1}
                        max={30}
                        placeholder="7"
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormDescription>
                      Nombre de jours d&apos;essai gratuit
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {/* Statut actif */}
            <FormField
              control={form.control}
              name="isActive"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Plan actif</FormLabel>
                    <FormDescription>
                      Activer immédiatement ce plan
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={loading}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="bg-primary hover:bg-primary/90"
              >
                {loading ? "Création..." : "Créer le plan"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
