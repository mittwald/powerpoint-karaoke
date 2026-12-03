import { useState } from "react";
import { useForm } from "react-hook-form";
import { useLocation } from "wouter";
import {
  Action,
  ActionGroup,
  Button,
  ColumnLayout,
  Content,
  Heading,
  IconDanger,
  IllustratedMessage,
  Label,
  Modal,
  NumberField,
  Option,
  RadioButton,
  RadioGroup,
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
  { value: "easy", label: "Easy", description: "Slightly amusing" },
  { value: "medium", label: "Medium", description: "Moderately absurd" },
  { value: "hard", label: "Hard", description: "Completely ridiculous" },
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

  const form = useForm<KeywordInput>({
    defaultValues: {
      keyword1: "",
      keyword2: "",
      keyword3: "",
      presenterName: "",
      difficulty: "medium",
      language: "english",
      slideCount: 15,
    },
  });

  const Field = typedField(form);

  const handleSubmit = async (values: KeywordInput) => {
    generatingModal.open();
    try {
      const id = await generatePresentation(values);
      return () => navigate(`/presentation/${id}`);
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
          <Heading level={1}>PowerPoint Karaoke</Heading>
          <Text>
            Enter at least one keyword and we generate a presentation you have
            never seen before.
          </Text>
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
          <Field
            name="presenterName"
            rules={{ required: "Enter the name of the presenter" }}
          >
            <TextField placeholder="e.g. Prof. Dr. Luisa Faßbender" data-testid="input-presenter-name">
              <Label>Presenter name</Label>
            </TextField>
          </Field>
        </Section>
        <Section>
          <Heading>Settings</Heading>
          <Field name="difficulty" rules={{ required: "Choose an absurdity level" }}>
            <RadioGroup m={[1, 1, 1]} data-testid="select-difficulty">
              <Label>Absurdity level</Label>
              {DIFFICULTY_OPTIONS.map((option) => (
                <RadioButton key={option.value} value={option.value}>
                  <Text>{option.label}</Text>
                  <Content>{option.description}</Content>
                </RadioButton>
              ))}
            </RadioGroup>
          </Field>
          <ColumnLayout m={[1, 1]}>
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
          </ColumnLayout>
          <ActionGroup>
            <SubmitButton showFeedback={false} data-testid="button-generate">
              Generate presentation
            </SubmitButton>
          </ActionGroup>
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
