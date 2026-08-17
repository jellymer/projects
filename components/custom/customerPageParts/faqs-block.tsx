"use client";

import { useState } from "react";
import { Search, HelpCircle, MessageSquare, Package, CreditCard, Truck, RefreshCw, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const categories = [
  { id: "all", name: "All Questions", icon: HelpCircle },
  { id: "orders", name: "Orders", icon: Package },
  { id: "payments", name: "Payments", icon: CreditCard },
  { id: "delivery", name: "Delivery", icon: Truck },
  { id: "products", name: "Products", icon: ShieldCheck },
  { id: "returns", name: "Returns", icon: RefreshCw },
];

const faqs = [
  {
    category: "orders",
    question: "How do I place an order?",
    answer:
      "Browse our products, add items to your cart, proceed to checkout, provide your shipping information, select a payment method, and confirm your order.",
  },
  {
    category: "orders",
    question: "Can I modify my order after placing it?",
    answer:
      "Orders can be modified within 1 hour of placement. Please contact our support team immediately for any changes.",
  },
  {
    category: "payments",
    question: "What payment methods do you accept?",
    answer: "We accept GCash, PayMaya, Bank Transfer, and PayPal.",
  },
  {
    category: "payments",
    question: "When will my payment be processed?",
    answer:
      "Payments are processed immediately upon confirmation. You will receive an e-receipt via email right after payment.",
  },
  {
    category: "delivery",
    question: "How long does delivery take?",
    answer:
      "Delivery typically takes 3-5 business days within Metro Manila, and 5-7 business days for provincial areas.",
  },
  {
    category: "delivery",
    question: "How much is the delivery fee?",
    answer:
      "Delivery fees start at ₱50 and vary based on your location and total order weight.",
  },
  {
    category: "products",
    question: "Are your products safe to use?",
    answer:
      "Yes, all our products are formulated following safety standards and are completely safe for their intended use.",
  },
  {
    category: "products",
    question: "Do you offer bulk orders?",
    answer:
      "Yes, we accept bulk orders! Lead times and discounts will be provided based on the ordered quantity.",
  },
  {
    category: "returns",
    question: "What is your return policy?",
    answer:
      "We accept returns for damaged products only. Please contact us within 24 hours of delivery with photos of the damaged items.",
  },
];

export default function FAQsBlock() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  const filteredFaqs = faqs.filter((faq) => {
    const matchesCategory =
      activeCategory === "all" || faq.category === activeCategory;
    const matchesSearch =
      !searchTerm ||
      faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-8">
      <div className="space-y-3 text-center">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
          Frequently Asked Questions
        </h1>
        <p className="mx-auto max-w-xl text-muted-foreground">
          Have questions? We&apos;re here to help. Search for answers or browse categories below.
        </p>
      </div>

      <div className="relative mx-auto max-w-2xl">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="h-12 pl-10 pr-4 text-base shadow-sm"
          placeholder="Search questions or keywords..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {categories.map((cat) => {
          const Icon = cat.icon;
          const isActive = activeCategory === cat.id;

          return (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all shadow-sm border",
                isActive
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background text-muted-foreground hover:bg-muted hover:text-foreground border-input"
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{cat.name}</span>
            </button>
          );
        })}
      </div>

      {filteredFaqs.length > 0 ? (
        <Card className="shadow-sm">
          <CardContent className="p-6">
            <Accordion className="w-full">
              {filteredFaqs.map((faq, index) => {
                const itemValue = `faq-${faq.category}-${index}`;
                return (
                  <AccordionItem
                    key={itemValue}
                    value={itemValue}
                    className="border-b last:border-0"
                  >
                    <AccordionTrigger className="text-left font-medium hover:no-underline hover:text-primary">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground leading-relaxed">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>
          </CardContent>
        </Card>
      ) : (
        <Alert variant="default" className="border-muted bg-muted/20">
          <HelpCircle className="h-4 w-4 text-muted-foreground" />
          <AlertTitle className="font-semibold">No results found</AlertTitle>
          <AlertDescription className="text-muted-foreground">
            We couldn&apos;t find any questions matching &quot;{searchTerm}&quot;. Try searching with a different term or contact support.
          </AlertDescription>
        </Alert>
      )}

      <Card className="border-dashed bg-muted/30 text-center">
        <CardHeader className="pb-3">
          <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
            <MessageSquare className="h-5 w-5" />
          </div>
          <CardTitle className="text-xl">Still need help?</CardTitle>
          <CardDescription>
            Can&apos;t find what you&apos;re looking for? Reach out to our customer care team.
          </CardDescription>
        </CardHeader>
        <CardContent className="pb-6">
          <Link
            href="/help"
            className={buttonVariants({ variant: "default" })}
          >
            Contact Support
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}