import { useEffect, useState } from "react";
import {
  Content,
  Heading,
  IllustratedMessage,
  LoadingSpinner,
  Modal,
  Text,
  type OverlayController,
} from "@mittwald/flow-react-components";

const LOADING_MESSAGES = [
  "Consulting the corporate buzzword generator...",
  "Adding unnecessary animations to slide transitions...",
  "Calibrating the synergy matrix...",
  "Generating fake statistics for maximum impact...",
  "Mixing fonts that shouldn't be together...",
  "Creating graphs with questionable data sources...",
  "Sprinkling industry jargon liberally...",
  "Ensuring every slide has at least one stock photo...",
  "Maximizing use of the word 'innovative'...",
  "Aligning the strategic paradigm shift...",
  "Optimizing for maximum bullet points...",
  "Teaching AI the art of corporate speak...",
  "Downloading more RAM for your slides...",
  "Reverse-engineering the PowerPoint 97 aesthetic...",
  "Asking ChatGPT to explain quantum mechanics in 3 slides...",
  "Convincing stock photo people to smile more awkwardly...",
  "Making sure Comic Sans isn't accidentally used...",
  "Calculating the optimal number of exclamation marks!!",
  "Preparing your elevator pitch for an escalator...",
  "Translating 'I don't know' into 'let's circle back'...",
];

function RotatingMessage() {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <Text aria-live="polite" data-testid="loading-message">
      {LOADING_MESSAGES[messageIndex]}
    </Text>
  );
}

interface GeneratingModalProps {
  controller: OverlayController;
}

/** Blocking overlay shown while the backend generates a presentation. */
export default function GeneratingModal({ controller }: GeneratingModalProps) {
  return (
    <Modal
      controller={controller}
      size="s"
      isDismissable={false}
      showCloseButton={false}
      data-testid="loading-screen"
    >
      <Content>
        <IllustratedMessage>
          <LoadingSpinner />
          <Heading>Generating your masterpiece</Heading>
          <RotatingMessage />
          <Text>This may take a few moments.</Text>
        </IllustratedMessage>
      </Content>
    </Modal>
  );
}
