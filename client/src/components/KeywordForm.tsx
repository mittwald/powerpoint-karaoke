import { useState } from "react";
import { useForm } from "react-hook-form";
import { useLocation } from "wouter";
import {
  Action,
  ActionGroup,
  Button,
  Checkbox,
  ColumnLayout,
  Content,
  Flex,
  Heading,
  IconDanger,
  IllustratedMessage,
  Label,
  Modal,
  NumberField,
  Option,
  Section,
  Select,
  Text,
  TextField,
  useModalController,
} from "@mittwald/flow-react-components";
import {
  Form,
  SubmitButton,
  typedField,
  useFormSubmitController,
} from "@mittwald/flow-react-components/react-hook-form";
import {
  type KeywordInput,
  MAX_SLIDE_COUNT,
  MIN_SLIDE_COUNT,
} from "@shared/schema";
import GeneratingModal from "./GeneratingModal";
import {
  DEFAULT_PRESENTATION_MINUTES,
  MAX_PRESENTATION_MINUTES,
  MIN_PRESENTATION_MINUTES,
  type PlaybackSettings,
  playbackSettingsToSearch,
} from "@/lib/playbackSettings";

// Playback settings are only used when showing the presentation; they are not
// sent to the generator.
type FormValues = KeywordInput & PlaybackSettings;

const LANGUAGE_OPTIONS: { value: KeywordInput["language"]; label: string }[] = [
  { value: "english", label: "English" },
  { value: "german", label: "German" },
  { value: "plattdeutsch", label: "Plattdeutsch (Low German)" },
  { value: "bairisch", label: "Bairisch (Bavarian)" },
  { value: "ruhrpott", label: "Ruhrpott-Deutsch" },
  { value: "scottish", label: "Scottish" },
];

const DIFFICULTY_OPTIONS: {
  value: KeywordInput["difficulty"];
  label: string;
  description: string;
}[] = [
  { value: "easy", label: "Easy", description: "amusing" },
  { value: "medium", label: "Medium", description: "absurd" },
  { value: "hard", label: "Hard", description: "ridiculous" },
];

async function generatePresentation(values: KeywordInput): Promise<string> {
  const response = await fetch("/api/generate-presentation", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "The presentation could not be generated. Try again in a moment.");
  }

  const result: { id: string } = await response.json();
  return result.id;
}

export default function KeywordForm() {
  const [, navigate] = useLocation();
  const [errorMessage, setErrorMessage] = useState<string>();
  const generatingModal = useModalController();
  const errorModal = useModalController();
  const submitController = useFormSubmitController();

  const form = useForm<FormValues>({
    defaultValues: {
      keyword1: "",
      keyword2: "",
      keyword3: "",
      presenterName: "",
      difficulty: "medium",
      language: "english",
      slideCount: 15,
      presentationMinutes: DEFAULT_PRESENTATION_MINUTES,
      autoAdvance: false,
      technicalDifficulties: false,
    },
  });

  const Field = typedField(form);

  const handleSubmit = async ({
    presentationMinutes,
    autoAdvance,
    technicalDifficulties,
    ...input
  }: FormValues) => {
    generatingModal.open();
    try {
      const id = await generatePresentation(input);
      const search = playbackSettingsToSearch({
        presentationMinutes,
        autoAdvance,
        technicalDifficulties,
      });
      return () => navigate(`/presentation/${id}?${search}`);
    } catch (error) {
      console.error("Error:", error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "The presentation could not be generated. Try again in a moment.",
      );
      errorModal.open();
    } finally {
      generatingModal.close();
    }
  };

  const retry = () => {
    errorModal.close();
    void submitController.submit();
  };

  return (
    <>
      <Form form={form} onSubmit={handleSubmit} submitController={submitController}>
        <Section>
          <Heading>Topic</Heading>
          <ColumnLayout m={[1, 1, 1]}>
            <Field
              name="keyword1"
              rules={{ required: "Enter at least one keyword" }}
            >
              <TextField placeholder="e.g. TYPO3" data-testid="input-keyword1">
                <Label>Keyword</Label>
              </TextField>
            </Field>
            <Field name="keyword2">
              <TextField data-testid="input-keyword2">
                <Label>Keyword</Label>
              </TextField>
            </Field>
            <Field name="keyword3">
              <TextField data-testid="input-keyword3">
                <Label>Keyword</Label>
              </TextField>
            </Field>
          </ColumnLayout>
          <ColumnLayout m={[2, 1]}>
            <Field
              name="presenterName"
              rules={{ required: "Enter the name of the presenter" }}
            >
              <TextField placeholder="e.g. Prof. Dr. Luisa Faßbender" data-testid="input-presenter-name">
                <Label>Presenter name</Label>
              </TextField>
            </Field>
            <Field name="language" rules={{ required: "Choose a language" }}>
              <Select data-testid="select-language">
                <Label>Language</Label>
                {LANGUAGE_OPTIONS.map((option) => (
                  <Option key={option.value} value={option.value}>
                    {option.label}
                  </Option>
                ))}
              </Select>
            </Field>
          </ColumnLayout>
        </Section>
        <Section>
          <Heading>Settings</Heading>
          <ColumnLayout m={[1, 1, 1]}>
            <Field name="difficulty" rules={{ required: "Choose an absurdity level" }}>
              <Select data-testid="select-difficulty">
                <Label>Absurdity level</Label>
                {DIFFICULTY_OPTIONS.map((option) => (
                  <Option key={option.value} value={option.value}>
                    {`${option.label} (${option.description})`}
                  </Option>
                ))}
              </Select>
            </Field>
            <Field
              name="slideCount"
              rules={{
                required: "Enter the number of slides",
                min: {
                  value: MIN_SLIDE_COUNT,
                  message: `A presentation needs at least ${MIN_SLIDE_COUNT} slides`,
                },
                max: {
                  value: MAX_SLIDE_COUNT,
                  message: `A presentation can have at most ${MAX_SLIDE_COUNT} slides`,
                },
              }}
            >
              <NumberField
                minValue={MIN_SLIDE_COUNT}
                maxValue={MAX_SLIDE_COUNT}
                data-testid="input-slidecount"
              >
                <Label>Number of slides</Label>
              </NumberField>
            </Field>
            <Field
              name="presentationMinutes"
              rules={{
                required: "Enter the presentation time",
                min: {
                  value: MIN_PRESENTATION_MINUTES,
                  message: `A presentation takes at least ${MIN_PRESENTATION_MINUTES} minute`,
                },
                max: {
                  value: MAX_PRESENTATION_MINUTES,
                  message: `A presentation takes at most ${MAX_PRESENTATION_MINUTES} minutes`,
                },
              }}
            >
              <NumberField
                minValue={MIN_PRESENTATION_MINUTES}
                maxValue={MAX_PRESENTATION_MINUTES}
                formatOptions={{ style: "unit", unit: "minute", unitDisplay: "long" }}
                data-testid="input-presentation-minutes"
              >
                <Label>Presentation time</Label>
              </NumberField>
            </Field>
          </ColumnLayout>
          <Flex align="center" justify="space-between" wrap="wrap" gap="m">
            <Flex align="center" wrap="wrap" columnGap="l" rowGap="s">
              <Field name="autoAdvance">
                <Checkbox data-testid="checkbox-auto-advance">
                  Auto-advance slides
                </Checkbox>
              </Field>
              <Field name="technicalDifficulties">
                <Checkbox data-testid="checkbox-technical-difficulties">
                  Technical difficulties
                </Checkbox>
              </Field>
            </Flex>
            <SubmitButton showFeedback={false} data-testid="button-generate">
              Generate presentation
            </SubmitButton>
          </Flex>
        </Section>
      </Form>

      <GeneratingModal controller={generatingModal} />

      <Modal controller={errorModal} size="s">
        <Content>
          <IllustratedMessage color="danger">
            <IconDanger />
            <Heading>Presentation not generated</Heading>
            <Text>{errorMessage}</Text>
          </IllustratedMessage>
        </Content>
        <ActionGroup>
          <Button onPress={retry}>Try again</Button>
          <Action closeModal>
            <Button slot="abort" variant="soft" color="secondary">
              Close
            </Button>
          </Action>
        </ActionGroup>
      </Modal>
    </>
  );
}
