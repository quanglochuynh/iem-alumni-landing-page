'use client';

import axios from 'axios';
import { Home, Maximize2, RefreshCw } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';
import { Link } from '@/i18n/navigation';
import type { Album, Image as GalleryImage } from './album.type';

const SLIDE_DURATION_MS = 7000;
const TRANSITION_DURATION_SECONDS = 0.9;

type Slide = {
  image: GalleryImage;
  albumName: string;
};

function shuffle<T>(items: T[]) {
  const shuffled = [...items];

  for (let index = shuffled.length - 1; index > 0; index--) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [
      shuffled[randomIndex],
      shuffled[index],
    ];
  }

  return shuffled;
}

const BUCKET_URL = process.env.NEXT_PUBLIC_R2_BASE_URL;

function resolveUrl(path: string) {
  if (/^https?:\/\//.test(path)) return path;
  return `${BUCKET_URL}/${path.replace(/^\//, '')}`;
}

async function loadSlides() {
  const response = await axios.get<Album[]>('/api/gallery/landing-page', {
    params: {
      href: 'slideshow',
    },
  });
  const albums = response.data;
  return shuffle(
    albums.flatMap((album) =>
      album.images.map((image) => ({ image, albumName: album.name })),
    ),
  );
}

export default function SlideshowPage() {
  const [slides, setSlides] = useState<Slide[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [canShowFullscreenPrompt, setCanShowFullscreenPrompt] = useState(false);

  const fetchSlides = useCallback(async () => {
    setLoading(true);
    setError(false);

    try {
      setSlides(await loadSlides());
      setActiveIndex(0);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  const enterFullscreen = useCallback(async () => {
    if (document.fullscreenElement) return;

    try {
      await document.documentElement.requestFullscreen();
    } catch {
      setCanShowFullscreenPrompt(true);
    }
  }, []);

  useEffect(() => {
    void fetchSlides();
    void enterFullscreen();

    const onFullscreenChange = () => {
      const fullscreen = Boolean(document.fullscreenElement);
      setIsFullscreen(fullscreen);
      if (fullscreen) setCanShowFullscreenPrompt(false);
    };

    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () =>
      document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, [enterFullscreen, fetchSlides]);

  useEffect(() => {
    if (slides.length < 2) return;

    const timer = window.setInterval(() => {
      setActiveIndex((current) =>
        current + 1 < slides.length ? current + 1 : 0,
      );
    }, SLIDE_DURATION_MS);

    return () => window.clearInterval(timer);
  }, [slides.length]);

  const slide = slides[activeIndex];
  const movesRight = activeIndex % 2 === 0;

  return (
    <div className="relative h-svh w-full overflow-hidden bg-black text-white">
      {loading && (
        <div className="absolute inset-0 grid place-items-center text-sm text-white/60 tracking-[0.3em]">
          Loading gallery
        </div>
      )}

      {!loading && (error || !slide) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 px-6 text-center">
          <p className="text-lg text-white/70">
            {error
              ? 'The gallery could not be loaded.'
              : 'There are no photos to display.'}
          </p>
          {error && (
            <button
              type="button"
              onClick={() => void fetchSlides()}
              className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-3 transition-colors hover:bg-white/20"
            >
              <RefreshCw className="size-4" />
              Try again
            </button>
          )}
        </div>
      )}

      <AnimatePresence initial={false}>
        {slide && (
          <motion.div
            key={slide.image.id}
            initial={{
              opacity: 0,
              scale: 1.02,
              x: movesRight ? '-1.5%' : '1.5%',
              y: movesRight ? '1%' : '-1%',
            }}
            animate={{
              opacity: 1,
              scale: 1.1,
              x: movesRight ? '1.5%' : '-1.5%',
              y: movesRight ? '-1%' : '1%',
            }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: {
                duration: TRANSITION_DURATION_SECONDS,
                ease: 'easeInOut',
              },
              scale: {
                duration: SLIDE_DURATION_MS / 1000,
                ease: 'easeInOut',
              },
              x: {
                duration: SLIDE_DURATION_MS / 1000,
                ease: 'easeInOut',
              },
              y: {
                duration: SLIDE_DURATION_MS / 1000,
                ease: 'easeInOut',
              },
            }}
            className="absolute inset-0"
          >
            <Image
              src={resolveUrl(slide.image.file.path)}
              alt={`${slide.albumName} slideshow photo`}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <Link
        href="/"
        aria-label="Go to home page"
        className="absolute bottom-5 left-5 z-10 flex items-center gap-2 rounded-full border border-white/20 bg-black/40 px-4 py-2 text-sm text-white/90 backdrop-blur-md transition-colors hover:bg-black/60"
      >
        <Home className="size-4" />
        Home
      </Link>

      {!isFullscreen && (
        <button
          type="button"
          onClick={() => void enterFullscreen()}
          className={`absolute right-5 bottom-5 z-10 flex items-center gap-2 rounded-full border border-white/20 bg-black/40 px-4 py-2 text-sm text-white/90 backdrop-blur-md transition-colors hover:bg-black/60 ${
            canShowFullscreenPrompt ? 'ring-2 ring-white/30' : ''
          }`}
        >
          <Maximize2 className="size-4" />
          {canShowFullscreenPrompt ? 'Open fullscreen' : 'Fullscreen'}
        </button>
      )}
    </div>
  );
}
