"use client"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { useState } from "react";
import { Input } from '../ui/input';
import { useForm, Controller } from 'react-hook-form';
import { Field, FieldLabel } from '../ui/field';

type FaqItem = {
  value: string
  category: string
  question: string
  answer: string
}

const FaqBlock = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  const categories = [
    { id: "all", name: "All Questions" },
    { id: "orders", name: "Orders" },
    { id: "payments", name: "Payments" },
    { id: "delivery", name: "Delivery" },
    { id: "products", name: "Products" },
    { id: "returns", name: "Returns" },
  ];

  const faqItems: FaqItem[] = [
    {
      value: "item-1",
      category: "orders",
      question: "How do I place an order?",
      answer:
        "Browse our products, add items to cart, proceed to checkout, provide shipping information, select payment method, and confirm your order.",
    },
    {
      value: "item-2",
      category: "orders",
      question: "Can I modify my order after placing it?",
      answer:
        "Orders can be modified within 1 hour of placement. Contact us immediately for changes.",
    },
    {
      value: "item-3",
      category: "payments",
      question: "What payment methods do you accept?",
      answer: "We accept GCash, PayMaya, Bank Transfer, and PayPal.",
    },
    {
      value: "item-4",
      category: "payments",
      question: "When will my payment be processed?",
      answer:
        "Payments are processed immediately upon confirmation. You will receive an e-receipt via email.",
    },
    {
      value: "item-5",
      category: "delivery",
      question: "How long does delivery take?",
      answer:
        "Delivery typically takes 3-5 business days within Metro Manila, and 5-7 business days for provincial areas.",
    },
    {
      value: "item-6",
      category: "delivery",
      question: "How much is delivery fee?",
      answer:
        "Delivery fee starts at ₱50 and varies based on location and order value.",
    },
    {
      value: "item-7",
      category: "products",
      question: "Are your products safe to use?",
      answer:
        "Yes, all our products are mixed following safety standards and are safe for their intended use.",
    },
    {
      value: "item-8",
      category: "products",
      question: "Do you offer bulk orders?",
      answer:
        "Yes, we accept bulk orders. Lead time will be provided based on quantity.",
    },
    {
      value: "item-9",
      category: "returns",
      question: "What is your return policy?",
      answer:
        "We accept returns for damaged products only. Contact us within 24 hours of delivery.",
    },
  ]

  const filteredFaqs = faqItems.filter((faq) => {
    if (activeCategory !== "all" && faq.category !== activeCategory)
      return false;
    if (
      searchTerm &&
      !faq.question.toLowerCase().includes(searchTerm.toLowerCase())
    )
      return false;
    return true;
  });

  const form = useForm({
    defaultValues: { searchQuery: "" },
  });

  const handleChange =(e) =>{
    setSearchTerm(e.target.value);
  }

  return (
    <div className='w-full py-16'>
      <div className='mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8'>
        <div className='mb-12 text-center'>
          <h2 className='mb-4 text-4xl font-bold'>Frequently asked questions</h2>
          <p className='text-muted-foreground'>Everything you need to know about our different services.</p>
        </div>


            {/* Categories */}
            <div className="mb-4">
              <ul className="nav nav-pills justify-content-center">
                {categories.map((cat) => (
                  <li className="nav-item" key={cat.id}>
                    <a
                      className={`nav-link ${activeCategory === cat.id ? "active" : ""}`}
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        setActiveCategory(cat.id);
                      }}
                    >
                      {cat.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

          {/* FAQs Accordion */}
          <Accordion 
            className='flex flex-col gap-4'>
            {faqItems.map(item => (
              <AccordionItem key={item.value} value={item.value} className='rounded-md border!'>
                <AccordionTrigger className='cursor-pointer px-4 py-4'>{item.question}</AccordionTrigger>
                <AccordionContent className='text-muted-foreground px-4'>{item.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          {filteredFaqs.length === 0 && (
              <div className="alert alert-info text-center">
                No FAQs found matching your search.
              </div>
          )}
      </div>
    </div>
  )
}

export default FaqBlock;
