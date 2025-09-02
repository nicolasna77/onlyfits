"use client"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { forgotPassword } from "@/services/Users"
import { zodResolver } from "@hookform/resolvers/zod"
import { AlertCircle, CheckCircle, Loader2 } from "lucide-react"
import { useTranslations } from "next-intl"
import Link from "next/link"
import { useForm, type ControllerRenderProps } from "react-hook-form"
import { z } from "zod"
import { useState } from "react"

const formSchema = z.object({
  email: z.string().email("Email invalide"),
})

type FormValues = z.infer<typeof formSchema>

export default function ForgotPasswordForm() {
  const t = useTranslations("auth")
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
    },
  })

  async function onSubmit(data: FormValues) {
    setLoading(true)
    setError(null)

    try {
      const result = await forgotPassword(data.email)

      if (result.success) {
        setSuccess(true)
      } else {
        setError(result.message)
      }
    } catch (err: any) {
      setError(err.message || "Une erreur est survenue")
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="space-y-4 pt-4">
        <div className="text-center space-y-2">
          <CheckCircle className="h-12 w-12 text-green-500 mx-auto" />
          <h2 className="text-lg font-medium">{t("resetEmailSent")}</h2>
          <p className="text-sm text-muted-foreground">
            {t("resetEmailDescription")}
          </p>
        </div>

        <div className="text-center">
          <Link
            href="/auth/sign-in"
            className="text-sm text-primary hover:underline"
          >
            {t("backToSignIn")}
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4 pt-4">
      <div className="text-center space-y-2">
        <h2 className="text-lg font-medium">{t("forgotPasswordTitle")}</h2>
        <p className="text-xs text-muted-foreground md:text-sm">
          {t("forgotPasswordDescription")}
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Erreur</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4">
          <FormField
            control={form.control}
            name="email"
            render={({
              field,
            }: {
              field: ControllerRenderProps<FormValues, "email">
            }) => (
              <FormItem>
                <FormLabel>{t("email")}</FormLabel>
                <FormControl>
                  <Input type="email" placeholder="m@example.com" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              t("sendResetLink")
            )}
          </Button>
        </form>
      </Form>

      <div className="text-center">
        <Link
          href="/auth/sign-in"
          className="text-sm text-primary hover:underline"
        >
          {t("backToSignIn")}
        </Link>
      </div>
    </div>
  )
}
