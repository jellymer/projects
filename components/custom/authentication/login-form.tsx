"use client"

import { z } from "zod"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import Link from "next/link"
import { Loader2, Lock, Mail } from "lucide-react"
import { toast } from "sonner"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator"
import LoginWithGoogleButton from "./login-with-google"
import { useAuth } from "@/context/auth"

const formSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(2, "Password must be at least 2 characters"),
})

export default function CommonLoginForm({
  onSuccess,
}: {
  onSuccess?: () => void
}) {
  const auth = useAuth()
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  })

  const { isSubmitting } = form.formState

  const handleSubmit = async (data: z.infer<typeof formSchema>) => {
    try {
      await auth?.loginWithEmail(data.email, data.password)
      onSuccess?.()
    } catch (e: any) {
      toast.error("Error!", {
        description:
          e.code === "auth/invalid-credential"
            ? "Incorrect email or password"
            : "An error occurred during sign in",
      })
    }
  }

  return (
    <Card className="mx-auto w-full max-w-md shadow-sm">
      <CardHeader className="space-y-1 text-center">
        <CardTitle className="text-2xl font-bold tracking-tight">
          Welcome back
        </CardTitle>
        <CardDescription className="text-xs text-muted-foreground">
          Sign in to your account to manage orders and checkout
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <LoginWithGoogleButton />

        <div className="relative my-2 flex items-center justify-center">
          <Separator className="w-full" />
          <span className="absolute bg-card px-2 text-xs uppercase text-muted-foreground">
            Or continue with
          </span>
        </div>

        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
          <fieldset disabled={isSubmitting} className="space-y-4">
            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-xs font-semibold">
                    Email Address
                  </Label>
                  <div className="relative">
                    <Input
                      {...field}
                      id="email"
                      type="email"
                      placeholder="name@example.com"
                      aria-invalid={fieldState.invalid}
                      className="pr-8"
                    />
                    <Mail className="absolute right-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  </div>
                  {fieldState.error && (
                    <p className="text-xs text-destructive">
                      {fieldState.error.message}
                    </p>
                  )}
                </div>
              )}
            />

            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password" className="text-xs font-semibold">
                      Password
                    </Label>
                    <Link
                      href="/forgot-password"
                      className="text-xs text-primary underline-offset-4 hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <Input
                      {...field}
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      aria-invalid={fieldState.invalid}
                      className="pr-8"
                    />
                    <Lock className="absolute right-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  </div>
                  {fieldState.error && (
                    <p className="text-xs text-destructive">
                      {fieldState.error.message}
                    </p>
                  )}
                </div>
              )}
            />

            <Button
              type="submit"
              className="w-full font-semibold"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Logging in...
                </>
              ) : (
                "Log In"
              )}
            </Button>
          </fieldset>
        </form>
      </CardContent>

      <CardFooter className="flex justify-center border-t py-4 text-xs text-muted-foreground">
        <span>Don&apos;t have an account?</span>
        <Link
          href="/register"
          className="ml-1 font-semibold text-primary underline-offset-4 hover:underline"
        >
          Sign up
        </Link>
      </CardFooter>
    </Card>
  )
}