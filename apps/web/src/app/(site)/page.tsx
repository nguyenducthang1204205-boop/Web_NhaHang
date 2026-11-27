import { BranchesPreview } from "@/features/home/branches-preview";
import { FeaturedMenu } from "@/features/home/featured-menu";
import { FinalCta } from "@/features/home/final-cta";
import { Hero } from "@/features/home/hero";
import { Marquee } from "@/features/home/marquee";
import { PartyClub } from "@/features/home/party-club";
import { PotPicker } from "@/features/home/pot-picker";
import { PromotionsPreview } from "@/features/home/promotions-preview";
import { SignatureDish } from "@/features/home/signature-dish";
import { StoryTeaser } from "@/features/home/story-teaser";
import { Testimonials } from "@/features/home/testimonials";
import {
  getBranches,
  getHomeMenuPicks,
  getMenuItems,
  getPromotions,
  getSignatureDish,
  getTestimonials,
} from "@/lib/data";

/** Trang chủ: chỉ lấy dữ liệu & sắp xếp section — không chứa logic giao diện. */
export default async function HomePage() {
  const [signature, menuPicks, hotpots, branches, promotions, testimonials] = await Promise.all([
    getSignatureDish(),
    getHomeMenuPicks(8),
    getMenuItems("lau"),
    getBranches(),
    getPromotions(3),
    getTestimonials(),
  ]);

  return (
    <>
      <Hero />
      <FeaturedMenu items={menuPicks} />
      <Marquee />
      <PotPicker signature={signature} hotpots={hotpots} />
      {signature ? <SignatureDish dish={signature} /> : null}
      <PartyClub />
      <StoryTeaser />
      <PromotionsPreview promotions={promotions} />
      <Testimonials items={testimonials} />
      <BranchesPreview branches={branches} />
      <FinalCta />
    </>
  );
}
