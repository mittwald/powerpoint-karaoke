import {
  Button,
  Heading,
  IconSearch,
  IllustratedMessage,
  LayoutCard,
  Text,
} from "@mittwald/flow-react-components";
import { useLocation } from "wouter";
import FocusTaskLayout from "@/components/FocusTaskLayout";

export default function NotFound() {
  const [, navigate] = useLocation();

  return (
    <FocusTaskLayout>
      <LayoutCard>
        <IllustratedMessage>
          <IconSearch />
          <Heading level={1}>Page not found</Heading>
          <Text>This page does not exist. Start a new presentation instead.</Text>
          <Button onPress={() => navigate("/")}>Create presentation</Button>
        </IllustratedMessage>
      </LayoutCard>
    </FocusTaskLayout>
  );
}
