"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Switch } from "@/components/ui/switch"
import { CalendarIcon, Plus, Crown } from "lucide-react"
import { format } from "date-fns"
import { fr } from "date-fns/locale"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { createSubscription } from "@/services/Subscription"

const subscriptionSchema = z.object({
  plan: z.enum(["fan", "supporter", "vip"], {
    required_error: "Veuillez sélectionner un plan",
  }),
  referenceId: z.string().min(1, "ID utilisateur requis"),
  stripeCustomerId: z.string().optional().or(z.literal("")),
  stripeSubscriptionId: z.string().optional().or(z.literal("")),
  status: z.enum([
    "active",
    "canceled",
    "trialing",
    "past_due",
    "incomplete",
    "unpaid",
  ]),
  periodStart: z.date().optional(),
  periodEnd: z.date().optional(),
  cancelAtPeriodEnd: z.boolean(),
  seats: z
    .number()
    .min(1, "Au moins 1 siège requis")
    .max(100, "Maximum 100 sièges"),
  hasTrial: z.boolean(),
  trialStart: z.date().optional(),
  trialEnd: z.date().optional(),
})

type SubscriptionFormData = z.infer<typeof subscriptionSchema>

interface CreateSubscriptionFormProps {
  defaultReferenceId?: string
  onSuccess?: () => void
}

export default function CreateSubscriptionForm({
  defaultReferenceId,
  onSuccess,
}: CreateSubscriptionFormProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const form = useForm<SubscriptionFormData>({
    resolver: zodResolver(subscriptionSchema),
    defaultValues: {
      plan: "fan",
      referenceId: defaultReferenceId || "",
      stripeCustomerId: "",
      stripeSubscriptionId: "",
      status: "active",
      cancelAtPeriodEnd: false,
      seats: 1,
      hasTrial: false,
    },
  })

  const watchHasTrial = form.watch("hasTrial")

  const onSubmit = async (data: SubscriptionFormData) => {
    setLoading(true)
    try {
      // Préparer les données pour l'API
      const subscriptionData = {
        plan: data.plan,
        referenceId: data.referenceId,
        stripeCustomerId: data.stripeCustomerId || undefined,
        stripeSubscriptionId: data.stripeSubscriptionId || undefined,
        status: data.status,
        periodStart: data.periodStart || undefined,
        periodEnd: data.periodEnd || undefined,
        cancelAtPeriodEnd: data.cancelAtPeriodEnd,
        seats: data.seats,
        trialStart: data.hasTrial ? data.trialStart || undefined : undefined,
        trialEnd: data.hasTrial ? data.trialEnd || undefined : undefined,
      }

      const result = await createSubscription(subscriptionData)

      if ("error" in result && result.error) {
        toast.error(result.error.message.join(", "))
        return
      }

      if (result.success) {
        toast.success("Abonnement créé avec succès")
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

  const getPlanLabel = (plan: string) => {
    const labels = {
      fan: "Fan - Niveau de base",
      supporter: "Supporter - Niveau intermédiaire",
      vip: "VIP - Niveau premium",
    }
    return labels[plan as keyof typeof labels] || plan
  }

  const getPlanIcon = () => {
    return <Crown className="size-4" />
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="size-4" />
          Créer un abonnement
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Créer un nouvel abonnement</DialogTitle>
          <DialogDescription>
            Ajoutez un abonnement directement dans la base de données
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Plan */}
              <FormField
                control={form.control}
                name="plan"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Plan d&apos;abonnement</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner un plan" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {["fan", "supporter", "vip"].map((plan) => (
                          <SelectItem key={plan} value={plan}>
                            <div className="flex items-center gap-2">
                              {getPlanIcon()}
                              {getPlanLabel(plan)}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Référence ID */}
              <FormField
                control={form.control}
                name="referenceId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>ID Utilisateur</FormLabel>
                    <FormControl>
                      <Input placeholder="Entrez l'ID utilisateur" {...field} />
                    </FormControl>
                    <FormDescription>
                      L&apos;ID de l&apos;utilisateur qui s&apos;abonne
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Stripe Customer ID */}
              <FormField
                control={form.control}
                name="stripeCustomerId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Stripe Customer ID (optionnel)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="cus_..."
                        {...field}
                        value={field.value || ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Stripe Subscription ID */}
              <FormField
                control={form.control}
                name="stripeSubscriptionId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Stripe Subscription ID (optionnel)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="sub_..."
                        {...field}
                        value={field.value || ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Statut */}
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Statut</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="active">Actif</SelectItem>
                        <SelectItem value="trialing">En essai</SelectItem>
                        <SelectItem value="canceled">Annulé</SelectItem>
                        <SelectItem value="past_due">En retard</SelectItem>
                        <SelectItem value="incomplete">Incomplet</SelectItem>
                        <SelectItem value="unpaid">Impayé</SelectItem>
                      </SelectContent>
                    </Select>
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
                    <FormLabel>Nombre de sièges</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={1}
                        max={100}
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Annulation en fin de période */}
              <FormField
                control={form.control}
                name="cancelAtPeriodEnd"
                render={({ field }) => (
                  <FormItem className="flex flex-col justify-end">
                    <div className="flex items-center space-x-2">
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <FormLabel className="text-sm">
                        Annuler en fin de période
                      </FormLabel>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Période */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="periodStart"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Début de période (optionnel)</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            className={cn(
                              "pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground",
                            )}
                          >
                            {field.value ? (
                              format(field.value, "PPP", { locale: fr })
                            ) : (
                              <span>Sélectionner une date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) => date < new Date("1900-01-01")}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="periodEnd"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Fin de période (optionnel)</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            className={cn(
                              "pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground",
                            )}
                          >
                            {field.value ? (
                              format(field.value, "PPP", { locale: fr })
                            ) : (
                              <span>Sélectionner une date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) => date < new Date("1900-01-01")}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Période d'essai */}
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="hasTrial"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">
                        Période d&apos;essai
                      </FormLabel>
                      <FormDescription>
                        Activer une période d&apos;essai pour cet abonnement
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
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="trialStart"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Début de l&apos;essai</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                className={cn(
                                  "pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground",
                                )}
                              >
                                {field.value ? (
                                  format(field.value, "PPP", { locale: fr })
                                ) : (
                                  <span>Sélectionner une date</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              disabled={(date) => date < new Date("1900-01-01")}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="trialEnd"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Fin de l&apos;essai</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                className={cn(
                                  "pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground",
                                )}
                              >
                                {field.value ? (
                                  format(field.value, "PPP", { locale: fr })
                                ) : (
                                  <span>Sélectionner une date</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              disabled={(date) => date < new Date("1900-01-01")}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={loading}
              >
                Annuler
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Création..." : "Créer l'abonnement"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
