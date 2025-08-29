"use client"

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
import { Switch } from "@/components/ui/switch"
import { Euro } from "lucide-react"
import React, { forwardRef, useImperativeHandle } from "react"
import { type UseFormReturn } from "react-hook-form"
import { useCreatePlanForm, type PlanFormData } from "@/hooks/useCreatePlanForm"

interface CreatePlanFormProps {
  userId?: string
  onSuccess?: () => void
  onClose?: () => void
}

export interface CreatePlanFormRef {
  handleSubmit: () => Promise<void>
  loading: boolean
}

const fieldInput = [
  {
    name: "title" as const,
    label: "Titre du plan",
    placeholder: "Ex: Plan Premium, Accès VIP...",
    description: "Donnez un nom à votre plan d'abonnement",
    type: "text",
    component: "input",
    icon: undefined as React.ReactNode | undefined,
    min: undefined as number | undefined,
    step: undefined as number | undefined,
    className: undefined as string | undefined,
  },
  {
    name: "price" as const,
    label: "Prix mensuel (€)",
    placeholder: "9.99",
    description: "Prix en euros par mois pour vos abonnés",
    type: "number",
    component: "input",
    icon: <Euro className="size-4" />,
    min: 0,
    step: 0.01,
    className: undefined as string | undefined,
  },
  {
    name: "description" as const,
    label: "Description du plan",
    placeholder: "Décrivez ce que vos abonnés recevront...",
    description: "Expliquez les avantages et exclusivités de ce plan",
    type: "text",
    component: "textarea",
    className: "min-h-[80px]",
    icon: undefined as React.ReactNode | undefined,
    min: undefined as number | undefined,
    step: undefined as number | undefined,
  },
  {
    name: "isActive" as const,
    label: "Plan actif",
    placeholder: "",
    description: "Active ou désactive ce plan d'abonnement",
    type: "boolean",
    component: "switch",
    className: undefined as string | undefined,
    icon: undefined as React.ReactNode | undefined,
    min: undefined as number | undefined,
    step: undefined as number | undefined,
  },
  {
    name: "hasTrial" as const,
    label: "Période d'essai gratuite",
    placeholder: "",
    description: "Offre une période d'essai gratuite aux nouveaux abonnés",
    type: "boolean",
    component: "switch",
    className: undefined as string | undefined,
    icon: undefined as React.ReactNode | undefined,
    min: undefined as number | undefined,
    step: undefined as number | undefined,
  },
  {
    name: "trialDays" as const,
    label: "Durée de l'essai (jours)",
    placeholder: "7",
    description: "Nombre de jours d'essai gratuit (1-30)",
    type: "number",
    component: "input",
    className: undefined as string | undefined,
    icon: undefined as React.ReactNode | undefined,
    min: 1,
    step: 1,
  },
] as const
const PlanFormField = ({
  field,
  form,
  loading,
}: {
  field: (typeof fieldInput)[number]
  form: UseFormReturn<PlanFormData>
  loading: boolean
}) => (
  <FormField
    key={field.name}
    control={form.control}
    name={field.name}
    render={({ field: formField }) => (
      <FormItem>
        <FormLabel className={field.icon ? "flex items-center gap-2" : ""}>
          {field.icon}
          {field.label}
        </FormLabel>
        <FormControl>
          {field.component === "textarea" ? (
            <Textarea
              placeholder={field.placeholder}
              disabled={loading}
              {...formField}
            />
          ) : field.component === "switch" ? (
            <Switch
              checked={formField.value}
              onCheckedChange={formField.onChange}
              disabled={loading}
            />
          ) : (
            <Input
              type={field.type}
              {...(typeof field.min === "number" ? { min: field.min } : {})}
              {...(typeof field.step === "number" ? { step: field.step } : {})}
              placeholder={field.placeholder}
              disabled={loading}
              {...formField}
              onChange={(e) =>
                field.type === "number"
                  ? formField.onChange(Number(e.target.value))
                  : formField.onChange(e.target.value)
              }
            />
          )}
        </FormControl>
        <FormDescription>{field.description}</FormDescription>
        <FormMessage />
      </FormItem>
    )}
  />
)
const PlanFormFields = ({
  form,
  loading,
}: {
  form: UseFormReturn<PlanFormData>
  loading: boolean
}) => {
  const hasTrialValue = form.watch("hasTrial")
  
  return (
    <>
      {fieldInput.map((field) => {
        // Ne pas afficher trialDays si hasTrial est false
        if (field.name === "trialDays" && !hasTrialValue) {
          return null
        }
        
        return (
          <PlanFormField
            key={field.name}
            field={field}
            form={form}
            loading={loading}
          />
        )
      })}
    </>
  )
}
const CreatePlanForm = forwardRef<CreatePlanFormRef, CreatePlanFormProps>(
  ({ onSuccess, onClose }, ref) => {
    const { form, loading, onSubmit } = useCreatePlanForm({
      onSuccess,
      onClose,
    })

    useImperativeHandle(ref, () => ({
      handleSubmit: () => form.handleSubmit(onSubmit)(),
      loading,
    }))

    return (
      <div className="px-6 pt-4 pb-6">
        <Form {...form}>
          <form className="space-y-6">
            <PlanFormFields form={form} loading={loading} />
          </form>
        </Form>
      </div>
    )
  },
)

CreatePlanForm.displayName = "CreatePlanForm"

export default CreatePlanForm
