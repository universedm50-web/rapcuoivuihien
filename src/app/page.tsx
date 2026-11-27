import React, { Suspense } from "react";
import { HeroCinematic } from "@/components/home/HeroCinematic";
import { EditorialMarquee } from "@/components/motion/LuxuryEnhancements";
import { CoreServicesSection } from "@/components/home/CoreServicesSection";
import { LookbookHorizontalSection } from "@/components/home/LookbookHorizontalSection";
import { DayNightAlbumSection } from "@/components/home/DayNightAlbumSection";
import { ProcessAndTestimonialsSection } from "@/components/home/ProcessAndTestimonialsSection";
import { HomeEstimatorBridge } from "@/components/home/HomeEstimatorBridge";

export default function HomePage() {
  return (
    <>
      <HeroCinematic />
      <EditorialMarquee />
      <CoreServicesSection />
      <LookbookHorizontalSection />
      <DayNightAlbumSection />
      <ProcessAndTestimonialsSection />
      <Suspense fallback={<div className="py-20 bg-[#FAF7F2]" />}>
        <HomeEstimatorBridge />
      </Suspense>
    </>
  );
}
