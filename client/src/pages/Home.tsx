import { LayoutCard } from "@mittwald/flow-react-components";
import FocusTaskLayout from "@/components/FocusTaskLayout";
import KeywordForm from "@/components/KeywordForm";

export default function Home() {
  return (
    <FocusTaskLayout>
      <LayoutCard>
        <KeywordForm />
      </LayoutCard>
    </FocusTaskLayout>
  );
}
