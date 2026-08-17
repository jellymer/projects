import Link from "next/link";
import { Separator } from "../../ui/separator";

export function FooterMain() {
  return (
    <footer className="mt-auto border-t bg-zinc-900 text-zinc-100">
      <div className="container mx-auto grid gap-8 px-4 py-10 md:grid-cols-4">
        <div>
          <h5 className="mb-2 font-semibold">Ni-Q Cleaning Solutions</h5>
          <p className="text-sm text-zinc-400">
            Village East Avenue St. Cainta Rizal
          </p>
          <p className="text-sm text-zinc-400 mt-1">Contact: (123) 456-7890</p>
        </div>

        <div>
          <h5 className="mb-2 font-semibold">About Us</h5>
          <p className="text-sm text-zinc-400 mb-2 leading-relaxed">
            Established in 2017, Ni-Q specializes in manufacturing professional-grade cleaning solutions like detergent soap, dishwashing soap, and car shampoo.
          </p>
          <Link
            href="/about"
            className="text-xs font-semibold text-primary hover:underline"
          >
            Learn More &rarr;
          </Link>
        </div>

        <div>
          <h5 className="mb-2 font-semibold">Quick Links</h5>
          <ul className="space-y-1 text-sm">
            <li>
              <Link
                href="/catalog"
                className="text-zinc-300 transition-colors hover:text-white"
              >
                Store
              </Link>
            </li>
            <li>
              <Link
                href="/about"
                className="text-zinc-300 transition-colors hover:text-white"
              >
                Why Choose NiQ
              </Link>
            </li>
            <li>
              <Link
                href="/faqs"
                className="text-zinc-300 transition-colors hover:text-white"
              >
                FAQs
              </Link>
            </li>
            <li>
              <Link
                href="/terms"
                className="text-zinc-300 transition-colors hover:text-white"
              >
                Terms & Conditions
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h5 className="mb-2 font-semibold">Follow Us</h5>
          <p className="text-sm text-zinc-400">Stay connected on social media</p>
        </div>
      </div>
      
      <Separator className="bg-zinc-800" />
      <p className="py-4 text-center text-xs text-zinc-500">
        © 2026 Ni-Q Cleaning Solutions. All rights reserved.
      </p>
    </footer>
  );
}