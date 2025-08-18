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
import { Textarea } from "@/components/ui/textarea"
import { createPlan } from "@/services/Plan"
import { zodResolver } from "@hookform/resolvers/zod"
import { Crown, Euro, Plus } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

const subscriptionSchema = z.object({
  title: z
    .string()
    .min(1, "Titre requis")
    .max(50, "Titre trop long (max 50 caractères)"),
  price: z
    .number()
    .min(1, "Prix minimum 1€")
    .max(100, "Prix maximum 100€"),
  description: z
    .string()
    .min(10, "Description requise (min 10 caractères)")
    .max(200, "Description trop longue (max 200 caractères)"),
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
      title: "",
      price: 5,
      description: "",
    },
  })


  const onSubmit = async (data: SubscriptionFormData) => {
    setLoading(true)
    try {
      const planData = {
        name: data.title,
        price: data.price,
        description: data.description,
        group: "creator_plans",
        metadata: {
          price: data.price.toString(),
          description: data.description,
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
            {/* Titre du plan */}
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Titre du plan</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Ex: Plan Premium, Accès VIP..."
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Donnez un nom à votre plan d'abonnement
                  </FormDescription>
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
