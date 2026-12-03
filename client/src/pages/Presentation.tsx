import { useEffect, useState, useCallback } from "react";
import { useLocation, useRoute } from "wouter";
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
import styles from "./Presentation.module.css";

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
  const [currentSlide, setCurrentSlide] = useState(0);

  useDarkTheme();

  const { data, isLoading, error } = useQuery<{
    id: string;
    title: string;
    keywords: string[];
    slides: Slide[];
  }>({
    queryKey: ["/api/presentations", params?.id],
    enabled: !!params?.id,
  });

  const slides = data?.slides || [];

  const handlePrevious = useCallback(() => {
    if (slides.length === 0) return;
    setCurrentSlide((prev) => Math.max(0, prev - 1));
  }, [slides.length]);

  const handleNext = useCallback(() => {
    if (slides.length === 0) return;
    setCurrentSlide((prev) => Math.min(slides.length - 1, prev + 1));
  }, [slides.length]);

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
    <div className={styles.stage}>
      {slides[currentSlide] && <PresentationSlide slide={slides[currentSlide]} />}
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
