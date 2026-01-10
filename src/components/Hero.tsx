import { Button } from "@/components/ui/button";
import { ArrowDown } from "lucide-react";
import heroBanner from "@/assets/hero-banner.jpg";

const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        <img
          src={heroBanner}
          alt="Puniora Luxury Perfume Collection"
          className="w-full h-full object-cover scale-110 animate-scale-in transition-transform duration-[3s]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-transparent to-background/90" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/20 via-transparent to-background/20" />
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-6 text-center">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="animate-fade-in overflow-hidden">
             <span className="inline-block text-[10px] md:text-xs uppercase tracking-[0.5em] text-gold mb-2 animate-slide-up bg-gold/10 px-4 py-1.5 rounded-full backdrop-blur-sm">
                The Masterpiece Collection
             </span>
          </div>
          
          <h1 className="font-heading text-5xl md:text-7xl lg:text-8xl leading-[1.1] mb-6 animate-slide-up group">
            <span className="block mb-2 group-hover:translate-x-2 transition-transform duration-700">Essence of</span>
            <span className="gold-text-gradient italic block group-hover:-translate-x-2 transition-transform duration-700">Every Mood</span>
          </h1>

          <p className="text-muted-foreground text-sm md:text-xl max-w-lg mx-auto mb-10 animate-fade-in" style={{ animationDelay: '300ms' }}>
            Immerse yourself in a world where every scent tells a story. 
            Handcrafted luxury fragrances for the modern soul.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 animate-fade-in" style={{ animationDelay: '500ms' }}>
            <Button
              variant="gold"
              size="xl"
              asChild
              className="min-w-[200px] shadow-xl shadow-gold/20 hover:scale-105 transition-all duration-300"
            >
              <a href="#collection">Explore Collection</a>
            </Button>
            <Button
              variant="luxuryOutline"
              size="xl"
              asChild
              className="min-w-[200px] hover:bg-gold/5 transition-all duration-300"
            >
              <a href="#about">Our Story</a>
            </Button>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-24 left-1/2 -translate-x-1/2 animate-fade-in hidden md:block" style={{ animationDelay: "1s" }}>
          <div className="flex flex-col items-center gap-4">
            <span className="text-[10px] uppercase tracking-[0.4em] text-muted-foreground rotate-90 origin-left translate-x-3 mb-12">Scroll</span>
            <div className="w-px h-12 bg-gradient-to-b from-gold to-transparent animate-pulse" />
          </div>
        </div>
      </div>

      {/* USP Bar */}
      <div className="absolute bottom-0 left-0 right-0 glass-dark border-t-0 py-6 overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="flex flex-nowrap md:flex-wrap items-center justify-center gap-8 md:gap-12 text-white animate-fade-in">
            <div className="flex items-center gap-3 shrink-0">
               <div className="w-1.5 h-1.5 rounded-full bg-gold shadow-[0_0_8px_rgba(212,175,55,0.8)]" />
               <span className="text-[10px] md:text-xs uppercase tracking-[0.25em] font-medium">Cruelty-Free</span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
               <div className="w-1.5 h-1.5 rounded-full bg-gold shadow-[0_0_8px_rgba(212,175,55,0.8)]" />
               <span className="text-[10px] md:text-xs uppercase tracking-[0.25em] font-medium">Paraben-Free</span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
               <div className="w-1.5 h-1.5 rounded-full bg-gold shadow-[0_0_8px_rgba(212,175,55,0.8)]" />
               <span className="text-[10px] md:text-xs uppercase tracking-[0.25em] font-medium">25% Parfum</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
