import { typedCartesianChart } from "@mittwald/flow-react-components";
import type { GraphDataPoint } from "@shared/schema";
import SlideFrame from "./SlideFrame";
import styles from "./slides.module.css";

interface GraphSlideProps {
  content: string;
  graphTitle?: string;
  graphData: GraphDataPoint[];
}

const Chart = typedCartesianChart<GraphDataPoint>();

export default function GraphSlide({ graphData }: GraphSlideProps) {
  return (
    <SlideFrame>
      <div className={styles.content}>
        <div className={styles.chartPanel}>
          <Chart.Chart data={graphData} height="60vh">
            <Chart.Grid />
            <Chart.XAxis dataKey="label" interval={0} />
            <Chart.YAxis />
            <Chart.Bar dataKey="value" color="indigo" />
            <Chart.Tooltip />
          </Chart.Chart>
        </div>
      </div>
    </SlideFrame>
  );
}
