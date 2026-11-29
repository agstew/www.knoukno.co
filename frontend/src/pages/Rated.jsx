import ScorePage from '../components/ScorePage.jsx';

export default function Rated() {
  return (
    <ScorePage
      field="rate"
      title="Rate"
      hint="Rate each answer from 1 to 5. The rate is the divisor used for the average."
    />
  );
}
