import { buttonVariants } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ArrowRight, Sparkles, ShieldCheck } from 'lucide-react'
import Link from 'next/link'
import { getFeaturedProducts } from '@/data/products'
import FeaturedCarousel from './featured-carousel'

const storeData = {
  title: 'NiQ Cleaning Solutions',
  subtitle:
    'Professional-grade cleaning solutions engineered for maximum grease removal, hygiene, and lasting freshness.',
}

export default async function StorefrontHero() {
  const featuredProducts = await getFeaturedProducts(3);

  return (
    <section className="relative overflow-hidden bg-linear-to-b from-primary/5 via-background to-background py-16 lg:py-24 border-b">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          
          <header className="flex flex-col gap-6 lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="gap-1.5 bg-primary/10 text-primary px-3 py-1.5 text-xs font-semibold rounded-full dark:bg-primary/20 dark:text-primary-foreground border border-primary/20">
                <Sparkles className="h-3.5 w-3.5" /> Premium Quality Assured
              </Badge>
              <Badge variant="secondary" className="gap-1.5 bg-emerald-500/10 text-emerald-700 px-3 py-1.5 text-xs font-semibold rounded-full dark:bg-emerald-500/20 dark:text-emerald-300 border border-emerald-500/20">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" /> Eco-Friendly Options
              </Badge>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl leading-[1.1]">
              {storeData.title}
            </h1>

            <p className="text-muted-foreground max-w-lg text-lg sm:text-xl leading-relaxed">
              {storeData.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/catalog"
                className={buttonVariants({
                  size: "lg",
                  className: "h-12 px-8 rounded-full shadow-lg shadow-primary/25 text-base gap-2",
                })}
              >
                Explore Catalog
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/about"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className: "h-12 px-6 rounded-full text-base",
                })}
              >
                Why Choose NiQ
              </Link>
            </div>
          </header>

          <div className="flex flex-col gap-4 lg:col-span-6">
            <FeaturedCarousel products={featuredProducts} />
          </div>

        </div>
      </div>
    </section>
  )
}