import { Features } from "@/components/custom/customerPageParts/features";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, ShieldCheck, Sparkles, Droplets, MapPin } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      <Link
        href="/"
        className="mb-8 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors dark:text-slate-400 dark:hover:text-slate-50"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Storefront</span>
      </Link>

      <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary dark:bg-primary/20">
          <Sparkles className="h-3.5 w-3.5" /> Manufactured by DAEN Enterprises
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
          Why Choose NiQ Quality Solutions?
        </h1>
        <p className="text-muted-foreground text-lg sm:text-xl leading-relaxed">
          Established in 2017 and proudly based in Cainta, Rizal, DAEN Enterprises manufactures proven Nice, Innovative Quality (NiQ) cleaning formulas designed to make chores easier, faster, and more effective.
        </p>
      </div>

      <div className="mb-20">
        <Features />
      </div>

      <section className="rounded-3xl border bg-card p-8 sm:p-12 shadow-sm space-y-8 mb-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Innovative Cleaning Solutions That Save Time and Effort
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Developed by DAEN Enterprises, our signature products like <strong className="text-foreground">NiQ Walang Kuskus Detergent Powder</strong> and <strong className="text-foreground">NiQ Walang Punas Carwash Concentrate</strong> are carefully engineered. We purposefully use balanced raw materials—such as low-bubble soaking formulas—to penetrate and lift dirt safely without damaging fabrics or leaving water marks.
            </p>
            <ul className="space-y-3 pt-2">
              <li className="flex items-center gap-3 text-sm font-medium">
                <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
                <span><strong className="text-foreground">NiQ Walang Kuskus:</strong> Deep soak cleaning that protects clothes from thinning</span>
              </li>
              <li className="flex items-center gap-3 text-sm font-medium">
                <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
                <span><strong className="text-foreground">NiQ Walang Punas:</strong> Air-dry car wash concentrate preventing white water marks</span>
              </li>
              <li className="flex items-center gap-3 text-sm font-medium">
                <MapPin className="h-5 w-5 text-primary shrink-0" />
                <span>Based at 23-B Village East Avenue, Village East Executive Homes, Cainta, Rizal</span>
              </li>
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border bg-muted/40 p-6 flex flex-col justify-between space-y-4">
              <ShieldCheck className="h-8 w-8 text-primary" />
              <div>
                <h3 className="font-bold text-lg">Accredited Maker</h3>
                <p className="text-xs text-muted-foreground mt-1">Directly manufactured by DAEN Enterprises since 2017.</p>
              </div>
            </div>
            <div className="rounded-2xl border bg-muted/40 p-6 flex flex-col justify-between space-y-4">
              <Droplets className="h-8 w-8 text-emerald-500" />
              <div>
                <h3 className="font-bold text-lg">Trusted Partners</h3>
                <p className="text-xs text-muted-foreground mt-1">Available online via Lazada/Shopee and in-store at Sta. Lucia Supermarket.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="text-center space-y-4">
        <h3 className="text-xl font-bold">Experience the NiQ difference today!</h3>
        <div className="flex justify-center gap-4">
          <Link
            href="/catalog"
            className={buttonVariants({
              size: "lg",
              className: "rounded-full px-8",
            })}
          >
            Browse Catalog
          </Link>
        </div>
      </div>
    </div>
  );
}