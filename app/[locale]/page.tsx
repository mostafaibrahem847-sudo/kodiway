import { setRequestLocale } from "next-intl/server";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Benefits from "@/components/Benefits";
import ImpactStats from "@/components/ImpactStats";
import Network from "@/components/Network";
import Services from "@/components/Services";
import Testimonials from "@/components/Testimonials";
import News from "@/components/News";
import CtaBanner from "@/components/CtaBanner";
import Footer from "@/components/Footer";
import { benefitMeta } from "@/data/site";

type PageProps = { params: Promise<{ locale: string }> };

export default async function HomePage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div id="top">
      <Navbar />

      <main id="main">
        {/* Sticky poster: the cream sheet below scrolls up and covers it. */}
        <Hero />

        <div className="sheet" id="intro">
          {benefitMeta.map((meta, index) => (
            <Benefits key={meta.id} meta={meta} index={index} />
          ))}

          <ImpactStats />
          <Network />
          <Services />
          <Testimonials />
          <News />
          <CtaBanner />
        </div>
      </main>

      <Footer />
    </div>
  );
}
