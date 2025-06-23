"use client"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { signUp } from "@/services/Users"
import { zodResolver } from "@hookform/resolvers/zod"
import { FunctionComponent } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"

type SignUpFormDataType = z.infer<typeof formSchema>

const formSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1),
})

async function handleSignUp(formData: SignUpFormDataType) {
  try {
    console.log("email", formData.email)
    signUp(formData.email, formData.password, formData.name)
  } catch (error) {
    throw error
  }
}

const SignUpForm: FunctionComponent = () => {
  const form = useForm<SignUpFormDataType>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
      name: "",
    },
  })
  const onSubmit = (data: SignUpFormDataType) => {
    console.log(data.email)
    console.log(data.password)
    handleSignUp(data)
  }

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-50">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            // two functions submit, onsubmit for analytics and handlesubmit to handle business logic
            className="space-y-6"
            autoComplete="off"
          >
            <h2 className="text-2xl font-bold text-center mb-6 text-gray-900">
              Create your account
            </h2>
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="email"
                      placeholder="you@example.com"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-sm font-medium text-gray-700 mb-1">
                    Password
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="password"
                      placeholder="Enter a strong password"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-sm font-medium text-gray-700 mb-1">
                    Name
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="text"
                      placeholder="Your full name"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <button
              type="submit"
              className="w-full py-2 px-4 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 transition-colors"
            >
              Sign Up
            </button>
          </form>
        </Form>
      </div>
    </div>
  )
}

export default SignUpForm
