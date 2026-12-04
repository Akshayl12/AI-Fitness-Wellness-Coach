
import "./FeatureBase.css";

import BusyDayRescheduler from "./BusyDayRescheduler";
import WellnessConsistency from "./WellnessConsistency";
import PortionCorrection from "./PortionCorrection";
import HydrationReminder from "./HydrationReminder";
import ExplainableRecommendations from "./ExplainableRecommendations";
import GoalGapPredictor from "./GoalGapPredictor";
import MultilingualCoach from "./MultilingualCoach";
import LeftoverFood from "./LeftoverFood";
import PrivacyLocalAI from "./PrivacyLocalAI";

const features = [
  { name: "Busy-Day Workout Rescheduler", component: BusyDayRescheduler },
  { name: "Wellness Consistency Score", component: WellnessConsistency },
  { name: "Portion Correction & Confidence", component: PortionCorrection },
  { name: "Context-Aware Hydration", component: HydrationReminder },
  { name: "Explainable AI Recommendations", component: ExplainableRecommendations },
  { name: "Goal Gap Predictor", component: GoalGapPredictor },
  { name: "Multilingual Wellness Coach", component: MultilingualCoach },
  { name: "Leftover Food & Waste Reducer", component: LeftoverFood },
  { name: "Privacy-First Local AI", component: PrivacyLocalAI },
];

export default function FeatureHub({ featureName }) {
  const selected = features.find((feature) => feature.name === featureName);
  if (!selected) return <p>Choose a wellness feature from the sidebar.</p>;

  const Page = selected.component;
  return <Page key={selected.name} />;
}
