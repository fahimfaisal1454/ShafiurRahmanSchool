import { useEffect, useRef, useState } from "react";
import AxiosInstance from "./AxiosInstance";

/**
 * BannerCarousel
 * - Fetches /banners/
 * - Shows up to 5 latest banners
 * - Auto-play, arrows, dots, pause on hover, swipe support
 */
export default function BannerCarousel() {
  const [slides, setSlides] = useState([]);
  const [index, setIndex] = useState(0);
  const [hovering, setHovering] = useState(false);
  const trackRef = useRef(null);
  const startX = useRef(0);
  const deltaX = useRef(0);

  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const res = await AxiosInstance.get("banners/");
        const items = Array.isArray(res.data) ? res.data : [];
        // take newest 5 (assuming API returns oldest->newest; adjust if needed)
        const top5 = items.slice(-5);
        setSlides(top5);
      } catch (e) {
        console.error("Failed to fetch banners", e);
      }
    };
    fetchBanners();
  }, []);

  // Auto-play
  useEffect(() => {
    if (!slides.length) return;
    if (hovering) return;
    const t = setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, 3500);
    return () => clearInterval(t);
  }, [slides.length, hovering]);

  // Touch handlers (mobile swipe)
  const onTouchStart = (e) => {
    startX.current = e.touches[0].clientX;
    deltaX.current = 0;
  };
  const onTouchMove = (e) => {
    deltaX.current = e.touches[0].clientX - startX.current;
  };
  const onTouchEnd = () => {
    const threshold = 50;
    if (deltaX.current > threshold) {
      // swipe right -> prev
      setIndex((i) => (i - 1 + slides.length) % slides.length);
    } else if (deltaX.current < -threshold) {
      // swipe left -> next
      setIndex((i) => (i + 1) % slides.length);
    }
  };

  if (slides.length === 0) return null;

  return (
    <section
      className="mt-8"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
    >
      <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-md overflow-hidden">
        <div
          className="relative w-full h-56 sm:h-72 md:h-80"
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
          {/* Slides */}
          <div
            ref={trackRef}
            className="absolute inset-0 flex transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${index * 100}%)` }}
          >
            {slides.map((s, i) => (
              <div
                key={s.id ?? i}
                className="w-full shrink-0 relative"
                aria-hidden={index !== i}
              >
                <img
                  src={s.image}
                  alt={s.title || `Banner ${i + 1}`}
                  className="w-full h-56 sm:h-72 md:h-80 object-cover"
                  loading="lazy"
                />
                {s.title && (
                  <div className="absolute bottom-0 left-0 right-0 bg-black/40 text-white text-sm md:text-base px-3 py-2">
                    {s.title}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Arrows */}
          <button
            type="button"
            onClick={() => setIndex((i) => (i - 1 + slides.length) % slides.length)}
            className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full w-9 h-9 grid place-content-center"
            aria-label="Previous slide"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => setIndex((i) => (i + 1) % slides.length)}
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full w-9 h-9 grid place-content-center"
            aria-label="Next slide"
          >
            ›
          </button>

          {/* Dots */}
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => setIndex(i)}
                className={`w-2.5 h-2.5 rounded-full ${
                  i === index ? "bg-white" : "bg-white/50"
                }`}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
