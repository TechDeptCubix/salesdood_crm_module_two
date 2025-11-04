import React, { useEffect, useRef } from "react";

const BrandCarousel = () => {
  const companies = [
    {
      id: 1,
      name: "TechCorp",
      logo: (
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center">
            <div className="w-3 h-3 bg-white rounded-full"></div>
          </div>
          <span className="font-bold text-gray-800">TechCorp</span>
        </div>
      ),
    },
    {
      id: 2,
      name: "InnovateHub",
      logo: (
        <div className="flex items-center gap-1">
          <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center transform rotate-45">
            <div className="w-4 h-4 bg-white transform -rotate-45"></div>
          </div>
          <span className="font-semibold text-gray-800">InnovateHub</span>
        </div>
      ),
    },
    {
      id: 3,
      name: "DataFlow",
      logo: (
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            <div className="w-2 h-8 bg-purple-600 rounded-full"></div>
            <div className="w-2 h-6 bg-purple-400 rounded-full mt-2"></div>
            <div className="w-2 h-4 bg-purple-300 rounded-full mt-4"></div>
          </div>
          <span className="font-bold text-gray-800">DataFlow</span>
        </div>
      ),
    },
    {
      id: 4,
      name: "CloudSync",
      logo: (
        <div className="flex items-center gap-2">
          <div className="relative">
            <div className="w-6 h-4 bg-red-500 rounded-full"></div>
            <div className="w-4 h-3 bg-red-400 rounded-full absolute -bottom-1 left-1"></div>
            <div className="w-3 h-2 bg-red-300 rounded-full absolute -bottom-2 left-1.5"></div>
          </div>
          <span className="font-bold text-gray-800">CloudSync</span>
        </div>
      ),
    },
    {
      id: 5,
      name: "NextGen",
      logo: (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 border-4 border-orange-500 rounded-full flex items-center justify-center">
            <div className="w-0 h-0 border-l-2 border-r-2 border-b-3 border-transparent border-b-orange-500"></div>
          </div>
          <span className="font-bold text-gray-800">NextGen</span>
        </div>
      ),
    },
    {
      id: 6,
      name: "ByteWave",
      logo: (
        <div className="flex items-center gap-2">
          <div className="flex items-end gap-1">
            <div className="w-1 h-2 bg-teal-600"></div>
            <div className="w-1 h-4 bg-teal-500"></div>
            <div className="w-1 h-6 bg-teal-400"></div>
            <div className="w-1 h-4 bg-teal-500"></div>
            <div className="w-1 h-2 bg-teal-600"></div>
          </div>
          <span className="font-bold text-gray-800">ByteWave</span>
        </div>
      ),
    },
    {
      id: 7,
      name: "CodeMax",
      logo: (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 flex items-center justify-center font-mono text-white font-bold">
            &lt;/&gt;
          </div>
          <span className="font-bold text-gray-800">CodeMax</span>
        </div>
      ),
    },
    {
      id: 8,
      name: "DevCore",
      logo: (
        <div className="flex items-center gap-2">
          <div className="relative w-8 h-8">
            <div className="w-8 h-8 border-3 border-pink-500 rounded-full"></div>
            <div className="w-4 h-4 bg-pink-500 rounded-full absolute top-2 left-2"></div>
          </div>
          <span className="font-bold text-gray-800">DevCore</span>
        </div>
      ),
    },
    {
      id: 9,
      name: "WebFlow",
      logo: (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-cyan-500 rounded-lg flex items-center justify-center text-white font-bold text-lg">
            W
          </div>
          <span className="font-bold text-gray-800">WebFlow</span>
        </div>
      ),
    },
    {
      id: 10,
      name: "AppTech",
      logo: (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl flex items-center justify-center">
            <div className="w-5 h-5 bg-white rounded-md"></div>
          </div>
          <span className="font-bold text-gray-800">AppTech</span>
        </div>
      ),
    },
    {
      id: 11,
      name: "DigiPro",
      logo: (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-lime-500 transform rotate-12 flex items-center justify-center">
            <div className="w-4 h-4 bg-white transform -rotate-12 rounded-full"></div>
          </div>
          <span className="font-bold text-gray-800">DigiPro</span>
        </div>
      ),
    },
    {
      id: 12,
      name: "SysLink",
      logo: (
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            <div className="w-3 h-3 bg-rose-500 rounded-full"></div>
            <div className="w-3 h-3 bg-rose-400 rounded-full"></div>
            <div className="w-1 h-3 bg-rose-600"></div>
            <div className="w-3 h-3 bg-rose-400 rounded-full"></div>
            <div className="w-3 h-3 bg-rose-500 rounded-full"></div>
          </div>
          <span className="font-bold text-gray-800">SysLink</span>
        </div>
      ),
    },
  ];

  const scrollRef = useRef(null);

  useEffect(() => {
    const scrollContainer = scrollRef.current;
    if (!scrollContainer) return;

    let animationId;
    let scrollPosition = 0;

    const scroll = () => {
      scrollPosition += 0.5; // Adjust speed here (lower = slower)

      // Get the width of a single logo item (including gap)
      const logoWidth = 200; // Approximate width including gap
      const totalLogos = companies.length;
      const maxScroll = logoWidth * totalLogos;

      // Reset scroll position when we've scrolled past the original set
      if (scrollPosition >= maxScroll) {
        scrollPosition = 0;
      }

      scrollContainer.scrollLeft = scrollPosition;
      animationId = requestAnimationFrame(scroll);
    };

    animationId = requestAnimationFrame(scroll);

    // Pause animation on hover
    const handleMouseEnter = () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };

    const handleMouseLeave = () => {
      animationId = requestAnimationFrame(scroll);
    };

    scrollContainer.addEventListener("mouseenter", handleMouseEnter);
    scrollContainer.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
      if (scrollContainer) {
        scrollContainer.removeEventListener("mouseenter", handleMouseEnter);
        scrollContainer.removeEventListener("mouseleave", handleMouseLeave);
      }
    };
  }, [companies.length]);

  return (
    <div className="py-10">
      <p className="text-gray-500 text-sm mb-8 text-center">
        Trusted by leading companies in UAE
      </p>
      <div className="relative overflow-hidden">
        <div
          ref={scrollRef}
          className="flex gap-8 py-2 overflow-hidden"
          style={{
            scrollBehavior: "auto",
            maskImage:
              "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
            WebkitMaskImage:
              "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
          }}
        >
          {/* Duplicate logos for seamless infinite scroll */}
          {[...companies, ...companies, ...companies].map((company, idx) => (
            <div
              key={`${company.id}-${idx}`}
              className="flex-shrink-0 w-56 h-24 bg-white rounded-lg border border-gray-200 flex items-center justify-center px-4 filter grayscale hover:grayscale-0 transition-all duration-500 shadow-sm hover:shadow-md cursor-pointer group"
            >
              <div className="transform group-hover:scale-105 transition-transform duration-300">
                {company.logo}
              </div>
            </div>
          ))}
        </div>

        {/* Gradient fade edges */}
        <div className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-white to-transparent pointer-events-none z-10"></div>
        <div className="absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-white to-transparent pointer-events-none z-10"></div>
      </div>
    </div>
  );
};

export default BrandCarousel;
