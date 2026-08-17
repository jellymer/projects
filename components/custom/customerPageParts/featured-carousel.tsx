"use client"

import { useState, useEffect } from 'react'
import { buttonVariants } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Flame } from 'lucide-react'
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel'
import Link from 'next/link'

export default function FeaturedCarousel({ products }: { products: any[] }) {
  const [api, setApi] = useState<{
    selectedScrollSnap: () => number
    scrollTo: (index: number) => void
  }>()
  const [currentSlide, setCurrentSlide] = useState(0)
  
  useEffect(() => {
    if (!api || products.length <= 1) return

    const interval = setInterval(() => {
      const nextSlide = (currentSlide + 1) % products.length
      api.scrollTo(nextSlide)
      setCurrentSlide(nextSlide)
    }, 5000)

    return () => clearInterval(interval)
  }, [api, currentSlide, products.length])

  if (!products || products.length === 0) {
    return (
      <div className="flex h-95 sm:h-110 w-full items-center justify-center rounded-2xl border bg-muted/40 text-sm text-muted-foreground">
        No featured products available.
      </div>
    )
  }

  return (
    <>
      <div className="relative w-full">
        <Carousel
          className="w-full"
          setApi={setApi}
          opts={{
            align: 'start',
            loop: true,
            duration: 25,
          }}
          onSelect={() => {
            if (api) {
              setCurrentSlide(api.selectedScrollSnap())
            }
          }}
        >
          <CarouselContent>
            {products.map((product) => (
              <CarouselItem key={product.id}>
                <Card className="relative overflow-hidden border bg-card shadow-xl rounded-2xl">
                  <CardContent className="p-0">
                    <div className="relative h-95 sm:h-110 w-full overflow-hidden bg-slate-900 flex items-center justify-center">
                    {product.images && product.images.length > 0 ? (
                        <img
                        src={product.images[0]}
                        alt={product.productName}
                        className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                        loading="lazy"
                        />
                    ) : (
                        <span className="text-xs text-slate-500 font-medium">No Image Available</span>
                    )}

                      <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/40 to-transparent" />

                      <div className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full bg-background/80 px-3 py-1 text-xs font-semibold text-foreground backdrop-blur-md shadow-sm border">
                        <Flame className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                        Top Seller
                      </div>

                      <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 flex flex-col gap-3 text-white">
                        <div className="flex items-center gap-2">
                          <Badge className="bg-primary text-primary-foreground font-semibold px-2.5 py-0.5 rounded-full text-xs">
                            Featured
                          </Badge>
                          <span className="text-xl font-bold text-emerald-400">
                            ₱{product.price?.toLocaleString()}
                          </span>
                        </div>

                        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                          {product.productName}
                        </h2>

                        <p className="text-sm sm:text-base text-gray-200 line-clamp-2 max-w-md">
                          {product.description}
                        </p>

                        <div className="flex items-center justify-start pt-2">
                          <Link
                            href={`/product/${product.id}`}
                            className={buttonVariants({
                              size: "sm",
                              className: "rounded-full px-6 bg-white text-slate-900 hover:bg-slate-100 dark:bg-slate-100 dark:text-slate-900 shadow-md font-medium",
                            })}
                          >
                            View Product
                          </Link>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      </div>

      {products.length > 1 && (
        <div className="flex justify-center items-center gap-2 pt-2">
          {products.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                api?.scrollTo(index)
                setCurrentSlide(index)
              }}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                currentSlide === index
                  ? 'w-8 bg-primary'
                  : 'w-2.5 bg-muted-foreground/30 hover:bg-muted-foreground/50'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </>
  )
}