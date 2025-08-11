"use client"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { useState } from "react"
import { AlertCircle, Loader2 } from "lucide-react"
import { authClient } from "@/lib/auth-client"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useTranslations } from "next-intl"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { ControllerRenderProps, Resolver } from "react-hook-form"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { useSearchParams } from "next/navigation"
import { AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Alert } from "@/components/ui/alert"

const createFormSchema = (t: (key: string) => string) => z.object({
  email: z.string().email(t('invalidEmail')),
  password: z.string().min(1, t('required')),
  rememberMe: z.boolean(),
})

type FormValues = z.infer<ReturnType<typeof createFormSchema>>

export default function SignIn() {
  const t = useTranslations('auth')
  const tForms = useTranslations('forms')
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get("callbackUrl")
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)

  const [loading, setLoading] = useState(false)

  const formSchema = createFormSchema(tForms)
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema) as Resolver<FormValues>,
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  })

  async function onSubmit(data: FormValues) {
    try {
      setLoading(true)
      await authClient.signIn.email(
        {
          email: data.email,
          password: data.password,
          rememberMe: data.rememberMe,
        },
        {
          onRequest: () => setLoading(true),
          onResponse: () => setLoading(false),
          redirectTo: callbackUrl || "/",
          onError: (ctx) => {
            setLoading(false)
            setError(ctx.error.message || "Une erreur est survenue")
          },
          callbackUrl: callbackUrl || "/",
          onSuccess: () => router.push(callbackUrl || "/"),
        },
      )
    } catch {
      setLoading(false)

      toast.error("Une erreur est survenue lors de la connexion")
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-lg text-center md:text-xl">
            Connexion
          </CardTitle>
          <CardDescription className="text-xs text-center md:text-sm">
            Entrez votre email ci-dessous pour vous connecter à votre compte
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <div className=" py-4 ">
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Erreur</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            </div>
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
                    <FormLabel>{t('email')}</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="m@example.com"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({
                  field,
                }: {
                  field: ControllerRenderProps<FormValues, "password">
                }) => (
                  <FormItem>
                    <div className="flex items-center justify-between">
                      <FormLabel>{t('password')}</FormLabel>
                      <Link
                        href="/auth/forgot-password"
                        className="text-sm text-primary hover:underline"
                      >
                        {t('forgotPassword')}
                      </Link>
                    </div>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="password"
                        autoComplete="password"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="rememberMe"
                render={({
                  field,
                }: {
                  field: ControllerRenderProps<FormValues, "rememberMe">
                }) => (
                  <FormItem className="flex items-center gap-2">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <FormLabel className="!mt-0">Se souvenir de moi</FormLabel>
                  </FormItem>
                )}
              />

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  "Connexion"
                )}
              </Button>
            </form>
          </Form>
          <CardFooter className="flex items-center justify-center py-4 gap-2">
            <p>Vous n&apos;avez pas de compte ?</p>
            <Link className="hover:underline" href="/auth/sign-up">
              Inscrivez-vous
            </Link>
          </CardFooter>
        </CardContent>
      </Card>
    </div>
  )
}
