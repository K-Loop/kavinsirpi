import React, { useState, useRef, useEffect, useCallback } from 'react';
import ProjectLightbox from './ProjectLightbox';
import { useTheme } from '../context/ThemeContext';
import { useArtworks } from '../context/ArtworksContext';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Filter,
  LayoutGrid,
  Film,
  Sparkles,
  Maximize2,
  MoveHorizontal
} from 'lucide-react';

export default function ArtworkGallery() {
  const { theme } = useTheme();
  const { artworks, categories } = useArtworks();
  const [selectedCategory, setSelectedCategory] = useState("All Works");
  const [activeArtworkIndex, setActiveArtworkIndex] = useState(null);
  const [hoveredArtwork, setHoveredArtwork] = useState(null);
  const [viewMode, setViewMode] = useState('grid'); // Gallery-first dense Album Grid default
  const [carouselIsHovered, setCarouselIsHovered] = useState(false);

  // Drag-to-swipe & progress state for optional Swipe Reel
  const [isDragging, setIsDragging] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(1);
  const [scrollPercent, setScrollPercent] = useState(0);
  const [hasInteracted, setHasInteracted] = useState(false);

  const dragStartX = useRef(0);
  const dragScrollLeft = useRef(0);
  const hasDragged = useRef(false);

  const filteredArtworks = (selectedCategory === "All Works"
    ? artworks
    : artworks.filter(art => art.category === selectedCategory)
  ).slice().sort((a, b) => (a.displayOrder || 99) - (b.displayOrder || 99));

  const activeArtwork = activeArtworkIndex !== null ? filteredArtworks[activeArtworkIndex] : null;

  const handlePrev = () => {
    if (activeArtworkIndex > 0) {
      setActiveArtworkIndex(activeArtworkIndex - 1);
    }
  };

  const handleNext = () => {
    if (activeArtworkIndex < filteredArtworks.length - 1) {
      setActiveArtworkIndex(activeArtworkIndex + 1);
    }
  };

  const categoriesRef = useRef(null);
  const bigCarouselRef = useRef(null);

  const scrollCategories = (direction) => {
    if (categoriesRef.current) {
      const scrollAmount = 260;
      categoriesRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const scrollBigCarousel = (direction) => {
    setHasInteracted(true);
    if (bigCarouselRef.current) {
      const cardStep = Math.min(bigCarouselRef.current.clientWidth * 0.8, 420);
      bigCarouselRef.current.scrollBy({
        left: direction === 'left' ? -cardStep : cardStep,
        behavior: 'smooth'
      });
    }
  };

  const handleCarouselScroll = useCallback(() => {
    const el = bigCarouselRef.current;
    if (!el || filteredArtworks.length === 0) return;

    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) {
      setScrollPercent(100);
      setCurrentSlide(1);
      return;
    }

    const ratio = Math.min(1, Math.max(0, el.scrollLeft / maxScroll));
    setScrollPercent(Math.round(ratio * 100));

    const estimatedIndex = Math.round(ratio * (filteredArtworks.length - 1)) + 1;
    setCurrentSlide(Math.min(filteredArtworks.length, Math.max(1, estimatedIndex)));

    if (el.scrollLeft > 20) {
      setHasInteracted(true);
    }
  }, [filteredArtworks.length]);

  useEffect(() => {
    if (bigCarouselRef.current) {
      bigCarouselRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
    setCurrentSlide(1);
    setScrollPercent(0);
  }, [selectedCategory, viewMode]);

  const handleMouseDown = (e) => {
    if (!bigCarouselRef.current) return;
    setIsDragging(true);
    setHasInteracted(true);
    hasDragged.current = false;
    dragStartX.current = e.pageX - bigCarouselRef.current.offsetLeft;
    dragScrollLeft.current = bigCarouselRef.current.scrollLeft;
  };

  const handleMouseMove = (e) => {
    if (!isDragging || !bigCarouselRef.current) return;
    e.preventDefault();
    const x = e.pageX - bigCarouselRef.current.offsetLeft;
    const walk = (x - dragStartX.current) * 1.45;
    if (Math.abs(walk) > 6) {
      hasDragged.current = true;
    }
    bigCarouselRef.current.scrollLeft = dragScrollLeft.current - walk;
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
    setCarouselIsHovered(false);
    setHoveredArtwork(null);
  };

  useEffect(() => {
    if (carouselIsHovered || isDragging || viewMode !== 'spotlight') return;
    const interval = setInterval(() => {
      if (bigCarouselRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = bigCarouselRef.current;
        if (scrollLeft + clientWidth >= scrollWidth - 20) {
          bigCarouselRef.current.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          bigCarouselRef.current.scrollBy({ left: 380, behavior: 'smooth' });
        }
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [carouselIsHovered, isDragging, filteredArtworks, viewMode]);

  return (
    <section id="artworks" className="relative pt-20 pb-16 sm:pt-24 sm:pb-24 bg-[#0a0a0d] min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-concrete-pattern opacity-25 pointer-events-none" />
      <div
        className="absolute top-16 left-1/2 -translate-x-1/2 w-[680px] h-[220px] rounded-full blur-[150px] pointer-events-none opacity-15"
        style={{ background: theme.accent }}
      />

      <div className="relative max-w-[1440px] mx-auto px-2.5 sm:px-6 lg:px-10">
        {/* Compact Gallery-First Header (puts maximum artworks above the fold on mobile & desktop) */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4 sm:mb-6 text-left px-1">
          <div>
            <div className="inline-flex items-center gap-2 mb-1">
              <Sparkles className="w-3.5 h-3.5" style={{ color: theme.accent }} />
              <span
                className="text-[10px] sm:text-[11px] uppercase tracking-[0.24em] font-medium"
                style={{ color: theme.accent }}
              >
                KAVIN SIRPI • {artworks.length}+ HANDCRAFTED RELIEF ARTWORKS
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-normal text-[#fbf8f3] tracking-wide leading-tight">
              Masterworks of Cement Relief
            </h1>
          </div>

          {/* View Mode Switcher & Quick Category Select */}
          <div className="flex items-center gap-2 self-start sm:self-end flex-shrink-0">
            <div className="flex items-center bg-[#121118] border border-[#242230] rounded-full p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                style={viewMode === 'grid' ? { backgroundColor: `${theme.accent}25`, color: theme.accent } : {}}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all ${
                  viewMode === 'grid'
                    ? 'font-semibold'
                    : 'text-[#8c8475] hover:text-[#ded3c1]'
                }`}
                title="Dense Multi-Artwork Grid"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Grid</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('spotlight')}
                style={viewMode === 'spotlight' ? { backgroundColor: `${theme.accent}25`, color: theme.accent } : {}}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all ${
                  viewMode === 'spotlight'
                    ? 'font-semibold'
                    : 'text-[#8c8475] hover:text-[#ded3c1]'
                }`}
                title="Swipeable Showcase Reel"
              >
                <Film className="w-3.5 h-3.5" />
                <span>Swipe</span>
              </button>
            </div>

            <div className="relative">
              <div className="flex items-center gap-1.5 bg-[#121118] border border-[#242230] hover:border-[#d48b4e]/60 rounded-full px-2.5 py-1.5 text-xs text-[#cfc4b2] shadow-md transition-colors">
                <Filter className="w-3.5 h-3.5" style={{ color: theme.accent }} />
                <select
                  value={selectedCategory}
                  onChange={(e) => {
                    setSelectedCategory(e.target.value);
                    setActiveArtworkIndex(null);
                    setHoveredArtwork(null);
                  }}
                  className="bg-transparent text-[#eee7dc] uppercase text-[10px] tracking-[0.12em] focus:outline-none cursor-pointer pr-1 max-w-[130px] sm:max-w-none"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat} className="bg-[#121118] text-[#eee7dc]">
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Category Album Pills */}
        <div className="mb-4 sm:mb-6 border-b border-[#1f1d2b] pb-3">
          <div className="relative flex items-center min-w-0 flex-1">
            <button
              type="button"
              onClick={() => scrollCategories('left')}
              aria-label="Scroll album categories left"
              className="hidden sm:flex items-center justify-center w-8 h-8 rounded-full bg-[#131219] hover:bg-[#1f1d28] border border-[#262433] text-[#b8ad9c] hover:text-[#fbf8f3] transition-all flex-shrink-0 mr-2 shadow-md"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div
              ref={categoriesRef}
              className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto scroll-smooth scrollbar-none py-0.5 px-0.5"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none', WebkitOverflowScrolling: 'touch' }}
            >
              {categories.map((category) => {
                const isSelected = selectedCategory === category;
                const count = category === "All Works"
                  ? artworks.length
                  : artworks.filter(a => a.category === category).length;

                return (
                  <button
                    key={category}
                    onClick={() => {
                      setSelectedCategory(category);
                      setActiveArtworkIndex(null);
                      setHoveredArtwork(null);
                    }}
                    style={isSelected ? { backgroundColor: theme.accent, color: '#09090c' } : {}}
                    className={`text-[11px] sm:text-xs uppercase tracking-[0.14em] px-3 sm:px-4 py-1.5 sm:py-2 rounded-full transition-all duration-300 whitespace-nowrap focus:outline-none flex-shrink-0 flex items-center gap-1.5 ${
                      isSelected
                        ? 'font-semibold shadow-lg'
                        : 'text-[#9e968a] hover:text-[#fbf8f3] bg-[#121118] sm:bg-transparent hover:bg-[#14131b] border border-[#22202c] sm:border-transparent hover:border-[#262433]'
                    }`}
                  >
                    <span>{category}</span>
                    <span
                      className={`text-[10px] font-mono px-1.5 rounded-full ${
                        isSelected ? 'bg-[#09090c]/25 text-[#09090c]' : 'bg-[#181622] text-[#716a5f]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => scrollCategories('right')}
              aria-label="Scroll album categories right"
              className="hidden sm:flex items-center justify-center w-8 h-8 rounded-full bg-[#131219] hover:bg-[#1f1d28] border border-[#262433] text-[#b8ad9c] hover:text-[#fbf8f3] transition-all flex-shrink-0 ml-2 shadow-md"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* =========================================================================
            PRIMARY VIEW: HIGH-DENSITY ARTWORK GALLERY GRID
            Shows 3 columns on mobile, 4 on tablet, 5 on laptop, 6 on wide desktop
            so visitors immediately see a rich collection packed with artworks!
           ========================================================================= */}
        {viewMode === 'grid' && (
          <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-1.5 sm:gap-3 md:gap-3.5">
            {filteredArtworks.map((artwork, index) => {
              return (
                <div
                  key={`album-${artwork.id}`}
                  onClick={() => setActiveArtworkIndex(index)}
                  onMouseEnter={() => setHoveredArtwork(artwork)}
                  onMouseLeave={() => setHoveredArtwork(null)}
                  className="group relative overflow-hidden rounded-lg sm:rounded-xl bg-[#121118] border border-[#22202d] hover:border-[#d48b4e]/85 transition-all duration-300 shadow-lg cursor-pointer select-none aspect-[3/4]"
                >
                  <img
                    src={artwork.image}
                    alt={artwork.title}
                    className="w-full h-full object-cover object-center transform group-hover:scale-106 transition-transform duration-500 ease-out"
                    loading={index < 12 ? "eager" : "lazy"}
                    onError={(e) => {
                      if (!e.currentTarget.dataset.triedFallback) {
                        e.currentTarget.dataset.triedFallback = 'true';
                        if (artwork.image && artwork.image.includes('/uploads/')) {
                          const base = artwork.image.split('/uploads/').pop().replace(/\.webp$/, '.jpeg');
                          e.currentTarget.src = `/images/crafts/${base}`;
                        }
                      }
                    }}
                  />

                  {/* Subtle bottom gradient for clean readability */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#060608]/90 via-[#060608]/15 to-transparent opacity-60 sm:opacity-50 group-hover:opacity-90 transition-opacity duration-300 pointer-events-none" />

                  {/* Expand icon on desktop hover */}
                  <div className="hidden sm:flex absolute top-2 right-2 z-20 w-7 h-7 rounded-full bg-[#08080c]/75 backdrop-blur-md border border-[#2a2838] group-hover:border-[#d48b4e] text-[#ded3c1] group-hover:text-[#fbf8f3] items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-md">
                    <Maximize2 className="w-3.5 h-3.5" />
                  </div>

                  {/* Category pill on sm+ screens */}
                  <div className="hidden sm:flex absolute top-2 left-2 z-20 items-center gap-1 flex-wrap">
                    <span className="text-[8px] uppercase tracking-[0.16em] font-medium bg-[#08080c]/80 backdrop-blur-md border border-[#252332] text-[#cfc4b2] px-1.5 py-0.5 rounded">
                      {artwork.category}
                    </span>
                  </div>

                  {/* Compact Bottom Caption */}
                  <div className="absolute inset-x-0 bottom-0 z-20 p-1.5 sm:p-3 text-left pointer-events-none">
                    <h3 className="font-display text-[10px] sm:text-xs md:text-sm font-medium text-[#fbf8f3] group-hover:text-[#f2bc88] transition-colors line-clamp-1 sm:line-clamp-2 leading-snug drop-shadow-md">
                      {artwork.title}
                    </h3>
                    <div className="hidden sm:flex items-center justify-between pt-1.5 mt-1 border-t border-white/10 text-[9px] uppercase tracking-[0.16em] font-medium text-[#d48b4e] opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <span className="inline-flex items-center gap-1">
                        <span>VIEW</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </span>
                      <span className="text-[#8c8475] font-mono">#{String(index + 1).padStart(2, '0')}</span>
                    </div>
                  </div>

                  <div className="absolute inset-0 border border-white/5 group-hover:border-[#d48b4e]/50 rounded-lg sm:rounded-xl pointer-events-none transition-colors" />
                </div>
              );
            })}
          </div>
        )}

        {/* =========================================================================
            SECONDARY VIEW: SWIPEABLE SHOWCASE REEL
           ========================================================================= */}
        {viewMode === 'spotlight' && (
          <div
            className="text-left relative"
            onMouseEnter={() => setCarouselIsHovered(true)}
            onMouseLeave={handleMouseUpOrLeave}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4 px-1">
              <div
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs tracking-[0.14em] uppercase transition-all duration-500 ${
                  hasInteracted
                    ? 'bg-[#14131b] border-[#282636] text-[#cfc4b2]'
                    : 'bg-[#d48b4e]/15 border-[#d48b4e]/60 text-[#f5c896] animate-pulse'
                }`}
              >
                <MoveHorizontal className="w-4 h-4 flex-shrink-0" style={{ color: theme.accent }} />
                <span className="font-semibold text-[11px]">
                  {hoveredArtwork ? hoveredArtwork.title : 'Swipe or Drag to Explore'}
                </span>
              </div>

              <div className="flex items-center gap-2 ml-auto">
                <div className="text-[11px] font-mono text-[#a9a296] bg-[#121118] px-3 py-1 rounded-full border border-[#242230]">
                  <span className="text-[#fbf8f3] font-semibold">
                    {String(currentSlide).padStart(2, '0')}
                  </span>
                  <span className="text-[#6d665a] mx-1">/</span>
                  <span>{String(filteredArtworks.length).padStart(2, '0')}</span>
                </div>

                <button
                  type="button"
                  onClick={() => scrollBigCarousel('left')}
                  aria-label="Swipe left to previous sculptures"
                  className="w-9 h-9 rounded-full bg-[#131219] hover:bg-[#1f1d28] border border-[#2a2838] hover:border-[#d48b4e] text-[#ded3c1] hover:text-[#fbf8f3] flex items-center justify-center transition-all shadow-lg"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollBigCarousel('right')}
                  aria-label="Swipe right to next sculptures"
                  className="w-9 h-9 rounded-full bg-[#131219] hover:bg-[#1f1d28] border border-[#2a2838] hover:border-[#d48b4e] text-[#ded3c1] hover:text-[#fbf8f3] flex items-center justify-center transition-all shadow-lg"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="relative">
              <div
                ref={bigCarouselRef}
                onScroll={handleCarouselScroll}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={() => setIsDragging(false)}
                className={`flex items-stretch gap-3.5 sm:gap-5 overflow-x-auto pb-4 pt-1 px-1 scrollbar-none snap-x snap-mandatory ${
                  isDragging ? 'cursor-grabbing select-none' : 'cursor-grab scroll-smooth'
                }`}
                style={{
                  scrollbarWidth: 'none',
                  msOverflowStyle: 'none',
                  WebkitOverflowScrolling: 'touch'
                }}
              >
                {filteredArtworks.map((artwork, index) => (
                  <div
                    key={`spotlight-${artwork.id}`}
                    onClick={() => {
                      if (!hasDragged.current) {
                        setActiveArtworkIndex(index);
                      }
                    }}
                    onMouseEnter={() => setHoveredArtwork(artwork)}
                    className="group relative flex-shrink-0 snap-center sm:snap-start w-[78vw] sm:w-[320px] md:w-[360px] aspect-[3/4] rounded-2xl overflow-hidden border border-[#282534] hover:border-[#d48b4e] transition-all duration-500 shadow-2xl bg-[#121118] select-none"
                  >
                    <img
                      src={artwork.image}
                      alt={artwork.title}
                      draggable={false}
                      className="w-full h-full object-cover object-center transform group-hover:scale-105 transition-transform duration-700 ease-out pointer-events-none"
                      loading={index < 3 ? "eager" : "lazy"}
                      onError={(e) => {
                        if (!e.currentTarget.dataset.triedFallback) {
                          e.currentTarget.dataset.triedFallback = 'true';
                          if (artwork.image && artwork.image.includes('/uploads/')) {
                            const base = artwork.image.split('/uploads/').pop().replace(/\.webp$/, '.jpeg');
                            e.currentTarget.src = `/images/crafts/${base}`;
                          }
                        }
                      }}
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-[#060609] via-[#060609]/35 to-transparent opacity-80 group-hover:opacity-95 transition-opacity duration-300 pointer-events-none" />

                    <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5 flex-wrap pointer-events-none">
                      <span
                        className="text-[9px] uppercase tracking-[0.2em] font-semibold bg-[#0a0a0e]/85 backdrop-blur-md border border-white/10 px-2.5 py-1 rounded-full"
                        style={{ color: theme.accent }}
                      >
                        {artwork.category}
                      </span>
                    </div>

                    <div className="absolute inset-x-0 bottom-0 z-20 flex flex-col justify-end p-4 sm:p-5 text-left pointer-events-none">
                      <span className="text-[10px] tracking-[0.22em] uppercase text-[#a9a296] font-mono mb-1">
                        NO. {String(index + 1).padStart(2, '0')}
                      </span>
                      <h4 className="font-display text-base sm:text-lg font-medium text-[#fbf8f3] group-hover:text-[#f2bc88] transition-colors line-clamp-2 leading-snug mb-1.5 drop-shadow-md">
                        {artwork.title}
                      </h4>
                      <div className="flex items-center justify-between pt-2 mt-1 border-t border-white/10 text-[10px] uppercase tracking-[0.18em] font-medium" style={{ color: theme.accent }}>
                        <span className="inline-flex items-center gap-1">
                          <span>TAP TO VIEW FULL</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </span>
                        <span className="text-[10px] text-[#9e968a] font-mono">Swipe →</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-3 flex items-center gap-4 px-1">
              <div className="flex-1 h-1.5 bg-[#191722] rounded-full overflow-hidden border border-[#252332]">
                <div
                  className="h-full rounded-full transition-all duration-300 ease-out"
                  style={{
                    width: `${Math.max(8, scrollPercent)}%`,
                    backgroundColor: theme.accent
                  }}
                />
              </div>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className="text-[11px] uppercase tracking-[0.16em] text-[#a9a296] hover:text-[#f2bc88] transition-colors whitespace-nowrap"
              >
                Grid View ({filteredArtworks.length}) →
              </button>
            </div>
          </div>
        )}

        {filteredArtworks.length === 0 && (
          <div className="py-20 text-center text-[#8c8475]">
            <p className="font-editorial text-lg">No artworks found in this album category.</p>
          </div>
        )}
      </div>

      {/* Full-Screen Lightbox with WhatsApp-Style Bottom Thumbnail Strip (opens when tapping any artwork) */}
      <ProjectLightbox
        artwork={activeArtwork}
        allArtworks={filteredArtworks}
        currentIndex={activeArtworkIndex}
        onSelectIndex={(index) => setActiveArtworkIndex(index)}
        onClose={() => setActiveArtworkIndex(null)}
        onPrev={handlePrev}
        onNext={handleNext}
        hasPrev={activeArtworkIndex > 0}
        hasNext={activeArtworkIndex < filteredArtworks.length - 1}
      />
    </section>
  );
}
