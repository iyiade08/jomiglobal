import { BrandStorySection } from "./brand-story-section";
import { CategorySection } from "./category-section";
import { FeaturedProductsSection } from "./featured-products-section";
import { GiftBoxesSection } from "./gift-boxes-section";
import { HeroSection } from "./hero-section";
import { AnniversarySaleSection } from "./newsletter-section";
import { JomiHeartsSection } from "./jomi-hearts-section";
import { InstagramSection } from "./instagram-section";
import { SiteFooter } from "./site-footer";

export function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-[#17110A]">
      <main>
        <HeroSection />

        <div className="border-b border-[#EADFC4] bg-[#FFF8E1] px-5 py-5 text-center text-[11px] font-medium uppercase tracking-[0.22em] text-[#6B5420] sm:text-xs sm:tracking-[0.3em]">
          Perfumes <b className="mx-3 text-[#C88E20] sm:mx-5">◆</b>
          Jewellery <b className="mx-3 text-[#C88E20] sm:mx-5">◆</b>
          Eyewear <b className="mx-3 text-[#C88E20] sm:mx-5">◆</b>
          Real Gold <b className="mx-3 text-[#C88E20] sm:mx-5">◆</b>
          Gift Boxes
        </div>

        <CategorySection />
        <BrandStorySection />
        <FeaturedProductsSection />
        <AnniversarySaleSection />
        <GiftBoxesSection />
        <JomiHeartsSection />
        <InstagramSection />
      </main>

      <SiteFooter />
    </div>
  );
}
