const PLANS = [
  {
    name: 'Free',
    price: 'Free for 3 days',
    counts: { questions: 5, examples: 5, answers: 5 },
    saveToDb: false,
  },
  {
    name: 'Member',
    price: '$39.00 / month',
    counts: { questions: 50, examples: 50, answers: 50, grades: 50, rated: 50, averages: 50 },
    saveToDb: true,
  },
  {
    name: 'Member-Bonus',
    price: '$199.00 / month',
    counts: { questions: 150, examples: 150, answers: 150, grades: 150, rated: 150, averages: 150 },
    saveToDb: true,
  },
  {
    name: 'Pro',
    price: '$75.99 / month',
    counts: { questions: 75, examples: 75, answers: 75, grades: 75, rated: 75, averages: 75 },
    saveToDb: true,
  },
  {
    name: 'Pro-Bonus',
    price: '$299.00 / month',
    counts: { questions: 175, examples: 175, answers: 175, grades: 175, rated: 175, averages: 175 },
    saveToDb: true,
  },
];

const LABELS = {
  questions: 'Questions',
  examples: 'Examples',
  answers: 'Answers',
  grades: 'Grades',
  rated: 'Rated',
  averages: 'Averages',
};

export default function Price() {
  return (
    <section className="page">
      <h1>Pricing</h1>
      <div className="plans">
        {PLANS.map((plan) => (
          <article className="plan" key={plan.name}>
            <h2>{plan.name}</h2>
            <p className="plan__price">{plan.price}</p>
            <ul>
              {Object.entries(plan.counts).map(([key, n]) => (
                <li key={key}>
                  {n} {LABELS[key]}
                </li>
              ))}
              <li>Save{plan.saveToDb ? ' to MongoDB' : ''}</li>
              <li>Print</li>
            </ul>
            <button type="button" className="btn btn--gold" disabled title="Checkout is coming with PayPal">
              Choose plan
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
