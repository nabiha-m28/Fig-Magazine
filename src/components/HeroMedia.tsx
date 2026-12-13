"use client";

import Image from "next/image";
import { useState, useEffect } from "react";

type HeroMediaProps = {
  titleTop: string;
  titleBottom: string;
  subtitle: string;
  subtitleEmphasis?: string;
  videoSrc: string;
};

// Carousel images — replace these paths later
const slides = [
  {
    desktop: "/media/background_home.JPG",
    mobile: "/media/background_mobile.jpeg",
  },
  {
    desktop: "/media/background_home.JPG",
    mobile: "/media/background_mobile.jpeg",
  },
  {
    desktop: "/media/background_home.JPG",
    mobile: "/media/background_mobile.jpeg",
  },
  {
    desktop: "/media/background_home.JPG",
    mobile: "/media/background_mobile.jpeg",
  },
  {
    desktop: "/media/background_home.JPG",
    mobile: "/media/background_mobile.jpeg",
  },
];

export default function HeroMedia({
  titleTop,
  titleBottom,
  subtitle,
  subtitleEmphasis,
}: HeroMediaProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  // Automatically advance every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [currentSlide]);

  // Navigate to the next image
  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  // Navigate to the previous image
  const prevSlide = () => {
    setCurrentSlide(
      (prev) => (prev - 1 + slides.length) % slides.length
    );
  };

  const emphasis = subtitleEmphasis ?? "";
  const emphasisIndex = emphasis ? subtitle.indexOf(emphasis) : -1;

  const beforeEmphasis =
    emphasisIndex >= 0 ? subtitle.slice(0, emphasisIndex) : subtitle;

  const afterEmphasis =
    emphasisIndex >= 0
      ? subtitle.slice(emphasisIndex + emphasis.length)
      : "";

  return (
    <section className="relative h-screen w-full overflow-hidden">

      {/* Carousel images */}
      <div
        className="absolute inset-0 flex transition-transform duration-1000 ease-in-out"
        style={{
          transform: `translateX(-${currentSlide * 100}%)`,
        }}
      >
        {slides.map((slide, index) => (
          <div
            key={index}
            className="relative h-full w-full flex-shrink-0 overflow-hidden"
          >
            {/* Mobile background */}
            <Image
              src={slide.mobile}
              alt={`Slide ${index + 1}`}
              fill
              className="object-cover md:hidden"
              style={{ transform: "scale(1.2)" }}
              priority={index === 0}
              sizes="100vw"
            />

            {/* Desktop background */}
            <Image
              src={slide.desktop}
              alt={`Slide ${index + 1}`}
              fill
              className="hidden object-cover md:block"
              style={{ objectPosition: "60% 55%" }}
              priority={index === 0}
              sizes="100vw"
            />
          </div>
        ))}
      </div>

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/40 to-black/70" />

      {/* Title and subtitle */}
      <div className="absolute inset-0 z-10 flex flex-col items-start justify-center px-4 md:px-10">
        <div className="w-full max-w-5xl text-left font-[var(--font-serif)] text-white">
          <h1 className="text-[clamp(4rem,16vw,13rem)] font-bold leading-[0.85] tracking-tight">
            <span className="block">{titleTop}</span>
            <span className="block">{titleBottom}</span>
          </h1>
        </div>

        <p
          className="absolute bottom-16 left-4 max-w-[calc(100%-2rem)] text-[10px] font-medium leading-relaxed tracking-wide text-white md:bottom-33 md:left-12 md:max-w-none md:text-sm md:whitespace-nowrap"
          style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
        >
          {beforeEmphasis}
          {emphasis && emphasisIndex >= 0 ? (
            <span className="font-bold">{emphasis}</span>
          ) : null}
          {afterEmphasis}
        </p>
      </div>

      {/* Previous arrow */}
      <button
        onClick={prevSlide}
        aria-label="Previous slide"
        className="absolute left-4 top-1/2 z-20 -translate-y-1/2 cursor-pointer text-1xl text-white/70 transition hover:text-white"
      >
        &#10094;
      </button>

      {/* Next arrow */}
      <button
        onClick={nextSlide}
        aria-label="Next slide"
        className="absolute right-4 top-1/2 z-20 -translate-y-1/2 cursor-pointer text-1xl text-white/70 transition hover:text-white"
      >
        &#10095;
      </button>

      {/* Carousel indicator dots */}
      <div className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 gap-3">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            aria-label={`Go to slide ${index + 1}`}
            aria-current={index === currentSlide ? "true" : undefined}
            className={`h-1.5 w-1.5 cursor-pointer rounded-full transition-all duration-300 ${index === currentSlide
              ? "bg-white"
              : "bg-white/40 hover:bg-white/70"
              }`}
          />
        ))}
      </div>

    </section>
  );
}