import StorefrontHero from "@/components/custom/customerPageParts/storefront-hero";

export default function HomePage() {
  return (
    <section className="bg-primary">
      <div className="container mx-auto flex flex-col items-center px-4 py-20 text-center">
        <StorefrontHero/>
      </div>
    </section>               
  );
}
