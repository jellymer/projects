"use client";

import { Card, CardContent, CardFooter, CardHeader} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Calendar, FileText, Info } from "lucide-react";

const sections = [
  {
    title: "1. Acceptance of Terms",
    body: "By accessing and using this website, you accept and agree to be bound by the terms and provisions of this agreement.",
  },
  {
    title: "2. Products and Services",
    body: "Ni-Q Cleaning Solutions provides cleaning products including but not limited to detergent soaps, dishwashing soaps, car shampoos, and bleaches. All products are manufactured and mixed by Ni-Q Cleaning Solutions.",
  },
  {
    title: "3. Orders and Payments",
    body: "All orders placed through this website are subject to acceptance and availability. Payment must be received in full before order processing begins. We accept payments through GCash, PayMaya, Bank Transfer, and PayPal.",
  },
  {
    title: "4. Shipping and Delivery",
    body: "Delivery is available within the Philippines only. Shipping costs are calculated based on location and order value. Delivery times are estimates and not guaranteed.",
  },
  {
    title: "5. Cancellations and Returns",
    body: "Orders can be cancelled before production begins. For bulk orders, cancellations must be made before production starts. Returns are accepted for damaged products only.",
  },
  {
    title: "6. Privacy and Data Protection",
    body: "We collect and store personal information necessary for order processing and delivery. Your data will not be shared with third parties without your consent.",
  },
  {
    title: "7. Changes to Terms",
    body: "Ni-Q Cleaning Solutions reserves the right to modify these terms at any time. Continued use of the website constitutes acceptance of modified terms.",
  },
];

export default function TermsBlock() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <FileText className="h-4 w-4" />
          <span>Legal Information</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
          Terms and Conditions
        </h1>
        <p className="text-sm text-muted-foreground">
          Please read these terms carefully before placing an order with Ni-Q Cleaning Solutions.
        </p>
      </div>

      <Card className="shadow-sm">
        <CardHeader className="border-b bg-muted/30 pb-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Ni-Q Cleaning Solutions</span>
            <span className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              Effective: February 2024
            </span>
          </div>
        </CardHeader>

        <CardContent className="divide-y p-6">
          {sections.map((section, index) => (
            <div
              key={section.title}
              className={`space-y-2 ${index === 0 ? "pb-6" : "py-6"}`}
            >
              <h3 className="text-base font-semibold tracking-tight text-foreground">
                {section.title}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {section.body}
              </p>
            </div>
          ))}
        </CardContent>

        <CardFooter className="border-t bg-muted/20 p-6">
          <Alert variant="default" className="border-primary/20 bg-primary/5">
            <Info className="h-4 w-4 text-primary" />
            <AlertTitle className="text-xs font-semibold uppercase tracking-wider text-primary">
              Questions regarding these terms?
            </AlertTitle>
            <AlertDescription className="text-xs text-muted-foreground">
              If you have any questions or require bulk order clarifications, please reach out through our official contact channels before completing your order.
            </AlertDescription>
          </Alert>
        </CardFooter>
      </Card>
    </div>
  );
}