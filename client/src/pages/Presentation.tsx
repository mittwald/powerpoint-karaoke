import { useEffect, useMemo, useState, useCallback, type CSSProperties } from "react";
import { useLocation, useRoute, useSearch } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
  Button,
  Flex,
  Heading,
  IconDanger,
  IllustratedMessage,
  LoadingSpinner,
  Text,
} from "@mittwald/flow-react-components";
import { type Slide } from "@shared/schema";
import PresentationSlide from "@/components/PresentationSlide";
import PresentationControls from "@/components/PresentationControls";
import PresentationTimer from "@/components/PresentationTimer";
import OvertimeChaos from "@/components/OvertimeChaos";
import {
  TechnicalDifficultyOverlay,
  TechnicalDifficultyPill,
  TechnicalDifficultyScreen,
} from "@/components/TechnicalDifficulties";
import { usePresentationTimer } from "@/hooks/usePresentationTimer";
import { useTechnicalDifficulties } from "@/hooks/useTechnicalDifficulties";
import { EASY_MODE_WARNING_MS } from "@/lib/technicalDifficulties";
import { playbackSettingsFromSearch } from "@/lib/playbackSettings";
import { getOvertimeLevel, getRainDropCount } from "@/lib/overtime";
import styles from "./Presentation.module.css";

const SLIDE_DISSOLVE_MS = 700;

/**
 * Slides are always black, so Flow components on top of them (controls,
 * chart axes, messages) have to render in the dark theme. Flow reads the
 * theme from `data-theme` on the root element.
 */
function useDarkTheme() {
  useEffect(() => {
    const root = document.documentElement;
    const previous = root.getAttribute("data-theme");
    root.setAttribute("data-theme", "dark");
    return () => {
      if (previous === null) {
        root.removeAttribute("data-theme");
      } else {
        root.setAttribute("data-theme", previous);
      }
    };
  }, []);
}

export default function Presentation() {
  const [, params] = useRoute("/presentation/:id");
  const [, navigate] = useLocation();
  // `previous` is the slide being dissolved away; it stays mounted underneath
  // the incoming slide until the fade-in has finished.
  const [{ current: currentSlide, previous: previousSlide }, setNavigation] =
    useState<{ current: number; previous: number | null }>({ current: 0, previous: null });

  useDarkTheme();

  const { data, isLoading, error } = useQuery<{
    id: string;
    title: string;
    keywords: string[];
    difficulty?: string;
    slides: Slide[];
  }>({
    queryKey: ["/api/presentations", params?.id],
    enabled: !!params?.id,
  });

  const slides = data?.slides || [];

  const goTo = useCallback(
    (getTarget: (current: number) => number) => {
      if (slides.length === 0) return;
      setNavigation((nav) => {
        const target = Math.min(slides.length - 1, Math.max(0, getTarget(nav.current)));
        return target === nav.current ? nav : { current: target, previous: nav.current };
      });
    },
    [slides.length],
  );

  const handlePrevious = useCallback(() => goTo((current) => current - 1), [goTo]);
  const handleNext = useCallback(() => goTo((current) => current + 1), [goTo]);

  const search = useSearch();
  const settings = useMemo(() => playbackSettingsFromSearch(search), [search]);
  const totalMs = settings.presentationMinutes * 60_000;
  const timer = usePresentationTimer({
    currentSlide,
    slideCount: slides.length,
    totalMs,
    autoAdvance: settings.autoAdvance,
    onAdvance: handleNext,
  });
  const overtimeLevel = getOvertimeLevel(timer.totalRemainingMs);
  const technicalDifficulty = useTechnicalDifficulties({
    enabled: settings.technicalDifficulties,
    isRunning: timer.isRunning,
    // Easy mode gets a heads-up before each difficulty.
    warningMs: data?.difficulty === "easy" ? EASY_MODE_WARNING_MS : 0,
  });

  // Unmount the outgoing slide once the incoming one has fully faded in.
  useEffect(() => {
    if (previousSlide === null) return;
    const timeout = setTimeout(
      () => setNavigation((nav) => ({ ...nav, previous: null })),
      SLIDE_DISSOLVE_MS,
    );
    return () => clearTimeout(timeout);
  }, [currentSlide, previousSlide]);

  // Preload all photos so a photo slide never dissolves in before its image.
  useEffect(() => {
    for (const slide of slides) {
      if (slide.type === "photo" && slide.imageUrl) {
        new Image().src = slide.imageUrl;
      }
    }
  }, [slides]);

  const handleExit = useCallback(() => {
    navigate("/");
  }, [navigate]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      switch (e.key) {
        case "ArrowLeft":
          handlePrevious();
          break;
        case "ArrowRight":
        case " ":
          e.preventDefault();
          handleNext();
          break;
        case "Escape":
          handleExit();
          break;
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [handlePrevious, handleNext, handleExit]);

  if (isLoading) {
    return (
      <Flex justify="center" align="center" className={styles.stage}>
        <LoadingSpinner aria-label="Loading presentation" />
      </Flex>
    );
  }

  if (error || !data) {
    return (
      <Flex justify="center" align="center" className={styles.stage}>
        <IllustratedMessage color="danger">
          <IconDanger />
          <Heading level={1}>Presentation not found</Heading>
          <Text>
            This presentation does not exist or could not be loaded. Create a
            new one instead.
          </Text>
          <Button onPress={handleExit} data-testid="button-go-home">
            Create presentation
          </Button>
        </IllustratedMessage>
      </Flex>
    );
  }

  return (
    <div className={styles.stage} data-overtime-level={overtimeLevel || undefined}>
      <TechnicalDifficultyScreen active={technicalDifficulty}>
        {/* One keyed list, so the outgoing slide keeps its component instance
            instead of remounting (which would e.g. restart chart animations). */}
        {[previousSlide, currentSlide].map((index) => {
          if (index === null || !slides[index]) return null;
          const isEntering = index === currentSlide;
          return (
            <div
              key={index}
              className={isEntering ? `${styles.slideLayer} ${styles.entering}` : styles.slideLayer}
              style={
                isEntering
                  ? ({ "--dissolve-duration": `${SLIDE_DISSOLVE_MS}ms` } as CSSProperties)
                  : undefined
              }
              aria-hidden={!isEntering}
              inert={!isEntering}
            >
              <PresentationSlide slide={slides[index]} />
            </div>
          );
        })}
      </TechnicalDifficultyScreen>
      <TechnicalDifficultyOverlay active={technicalDifficulty} />
      <OvertimeChaos level={overtimeLevel} dropCount={getRainDropCount(timer.totalRemainingMs)} />
      <PresentationTimer timer={timer} totalMs={totalMs} />
      <TechnicalDifficultyPill active={technicalDifficulty} />
      <PresentationControls
        currentSlide={currentSlide}
        totalSlides={slides.length}
        onPrevious={handlePrevious}
        onNext={handleNext}
        onExit={handleExit}
      />
    </div>
  );
}
