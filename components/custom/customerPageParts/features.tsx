"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Truck, ShieldCheck, Sparkles } from "lucide-react";

const features = [
  {
    icon: Sparkles,
    title: "Quality Products",
    description:
      "All our cleaning solutions are carefully mixed for optimal performance",
  },
  {
    icon: Truck,
    title: "Fast Delivery",
    description: "Quick and reliable delivery to your doorstep",
  },
  {
    icon: ShieldCheck,
    title: "Commercial Grade",
    description:
      "Formulated for heavy-duty grease removal and maximum hygiene standards",
  },
];

export function Features(){
    return(
        <div className="space-y-10">
          <div className="rounded-2xl border bg-card/60 backdrop-blur-sm p-6 sm:p-8 text-center max-w-3xl mx-auto shadow-sm">
            <h3 className="text-xl font-bold tracking-tight text-foreground mb-2">
              Established in 2017 • Proudly Crafted in Cainta, Rizal
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              NiQ is a trusted micro-enterprise manufacturing high-quality cleaning solutions—including detergent soap, dishwashing soap, and car shampoo. We are dedicated to providing reliable, effective formulations for both personal and commercial sanitation needs.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.title} className="border-0 shadow-sm bg-card">
                  <CardHeader className="items-center text-center">
                    <div className="mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <Icon className="h-7 w-7" />
                    </div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-center text-sm text-muted-foreground">
                    {feature.description}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
    );
}