"use client"

import React from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { CreditCard, Lock, ShieldCheck } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator"

const checkoutSchema = z
  .object({
    firstName: z.string().min(2, "First name is required"),
    lastName: z.string().min(2, "Last name is required"),
    email: z.string().email("Invalid email address"),
    address: z.string().min(5, "Address is required"),
    city: z.string().min(2, "City is required"),
    postalCode: z.string().min(3, "Postal code is required"),
    paymentMethod: z.enum(["card", "paypal"]),
    cardNumber: z.string().optional(),
    cardExpiry: z.string().optional(),
    cardCvc: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.paymentMethod === "card") {
        return (
          !!data.cardNumber &&
          /^\d{16}$/.test(data.cardNumber.replace(/\s/g, "")) &&
          !!data.cardExpiry &&
          /^(0[1-9]|1[0-2])\/\d{2}$/.test(data.cardExpiry) &&
          !!data.cardCvc &&
          /^\d{3,4}$/.test(data.cardCvc)
        );
      }
      return true;
    },
    {
      message: "Please enter valid card details",
      path: ["cardNumber"],
    }
  );

type CheckoutValues = z.infer<typeof checkoutSchema>

export function CheckoutForm() {
  const {
    register,
    handleSubmit,
    watch,
    control,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      address: "",
      city: "",
      postalCode: "",
      paymentMethod: "card",
      cardNumber: "",
      cardExpiry: "",
      cardCvc: "",
    },
  })

  const paymentMethod = watch("paymentMethod")

  function onSubmit(values: CheckoutValues) {
    console.log("Submitted Checkout Data:", values)
  }

  return (
    <div className="mx-auto max-w-4xl p-4 md:p-6">
      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Shipping Details</CardTitle>
                <CardDescription>
                  Where should we send your order?
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input
                      id="firstName"
                      placeholder="John"
                      aria-invalid={!!errors.firstName}
                      {...register("firstName")}
                    />
                    {errors.firstName && (
                      <p className="text-sm text-destructive">{errors.firstName.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      id="lastName"
                      placeholder="Doe"
                      aria-invalid={!!errors.lastName}
                      {...register("lastName")}
                    />
                    {errors.lastName && (
                      <p className="text-sm text-destructive">{errors.lastName.message}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="john@example.com"
                    aria-invalid={!!errors.email}
                    {...register("email")}
                  />
                  {errors.email && (
                    <p className="text-sm text-destructive">{errors.email.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Street Address</Label>
                  <Input
                    id="address"
                    placeholder="123 Main St"
                    aria-invalid={!!errors.address}
                    {...register("address")}
                  />
                  {errors.address && (
                    <p className="text-sm text-destructive">{errors.address.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      placeholder="New York"
                      aria-invalid={!!errors.city}
                      {...register("city")}
                    />
                    {errors.city && (
                      <p className="text-sm text-destructive">{errors.city.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="postalCode">Postal Code</Label>
                    <Input
                      id="postalCode"
                      placeholder="10001"
                      aria-invalid={!!errors.postalCode}
                      {...register("postalCode")}
                    />
                    {errors.postalCode && (
                      <p className="text-sm text-destructive">{errors.postalCode.message}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Payment Method</CardTitle>
                <CardDescription>
                  Select how you would like to pay.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Controller
                  control={control}
                  name="paymentMethod"
                  render={({ field }) => (
                    <RadioGroup
                      value={field.value}
                      onValueChange={field.onChange}
                      className="flex flex-col space-y-1"
                    >
                      <div className="flex items-center space-x-3 rounded-md border p-3">
                        <RadioGroupItem value="card" id="pay-card" />
                        <Label
                          htmlFor="pay-card"
                          className="flex w-full cursor-pointer items-center gap-2 font-normal"
                        >
                          <CreditCard className="h-4 w-4" /> Credit or Debit Card
                        </Label>
                      </div>
                      <div className="flex items-center space-x-3 rounded-md border p-3">
                        <RadioGroupItem value="paypal" id="pay-paypal" />
                        <Label
                          htmlFor="pay-paypal"
                          className="flex w-full cursor-pointer items-center gap-2 font-normal"
                        >
                          PayPal
                        </Label>
                      </div>
                    </RadioGroup>
                  )}
                />

                {paymentMethod === "card" && (
                  <div className="grid gap-4 pt-2">
                    <div className="space-y-2">
                      <Label htmlFor="cardNumber">Card Number</Label>
                      <Input
                        id="cardNumber"
                        placeholder="4532 •••• •••• 8892"
                        maxLength={19}
                        aria-invalid={!!errors.cardNumber}
                        {...register("cardNumber")}
                      />
                      {errors.cardNumber && (
                        <p className="text-sm text-destructive">{errors.cardNumber.message}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="cardExpiry">Expiry (MM/YY)</Label>
                        <Input
                          id="cardExpiry"
                          placeholder="12/28"
                          maxLength={5}
                          aria-invalid={!!errors.cardExpiry}
                          {...register("cardExpiry")}
                        />
                        {errors.cardExpiry && (
                          <p className="text-sm text-destructive">{errors.cardExpiry.message}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="cardCvc">CVC</Label>
                        <Input
                          id="cardCvc"
                          placeholder="123"
                          maxLength={4}
                          aria-invalid={!!errors.cardCvc}
                          {...register("cardCvc")}
                        />
                        {errors.cardCvc && (
                          <p className="text-sm text-destructive">{errors.cardCvc.message}</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
              <CardFooter>
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  <Lock className="mr-2 h-4 w-4" /> Pay $129.00
                </Button>
              </CardFooter>
            </Card>
          </form>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-sm">
                <span>Pro License (x1)</span>
                <span className="font-medium">$99.00</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Priority Support</span>
                <span className="font-medium">$30.00</span>
              </div>
              <Separator />
              <div className="flex justify-between text-sm">
                <span>Subtotal</span>
                <span>$129.00</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Shipping</span>
                <span className="text-muted-foreground">Free</span>
              </div>
              <Separator />
              <div className="flex justify-between text-base font-bold">
                <span>Total</span>
                <span>$129.00</span>
              </div>
            </CardContent>
            <CardFooter className="flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-green-600" />
              <span>Encrypted & secure 256-bit payment process</span>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  )
}