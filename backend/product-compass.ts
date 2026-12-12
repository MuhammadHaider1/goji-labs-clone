const strategies = {
  POC: "Proof of concept (POC): test product-market viability",
  MVP: "Minimum viable product (MVP): reduce risk and generate revenue",
  MLP: "Minimum lovable product (MLP): connect with your audience",
};
type Strategy = keyof typeof strategies;
type Choice = [answer: string, votes: Strategy[]];

export const questions: { question: string; choices: Choice[] }[] = [
  { question: "What kind of venture are you pursuing?", choices: [
    ["Build a new product from scratch", ["MVP"]], ["Overhaul an existing product", []],
    ["Improve a product’s existing features", ["MLP"]], ["Rescue an ongoing or past venture", []],
  ] },
  { question: "Who is the product for?", choices: [
    ["Business / Enterprise", ["MVP", "POC"]], ["Consumers", ["MVP", "POC"]], ["A very niche, well defined set of users", ["MLP"]],
  ] },
  { question: "How well defined is the product vision and strategy?", choices: [
    ["Not well defined", ["POC"]], ["I have an initial hypothesis", ["MVP", "POC"]],
    ["Clear vision and strategy", ["MVP", "MLP"]], ["I’ve validated a product-market fit", ["MLP"]],
  ] },
  { question: "What are your business goals for phase 1?", choices: [
    ["Learn as fast as possible", ["POC"]], ["Raise the next round of funding", ["MVP", "POC"]], ["Grow engagement and retention", ["MLP"]],
  ] },
  { question: "Which is most important to your launch strategy?", choices: [
    ["Time – I want to learn and fail fast", ["POC"]], ["Money – I’m working with a tight budget and need to be cost-effective", ["MVP"]],
    ["Quality – I prioritize creating a top-notch product, even if it takes time and resources", ["MLP"]],
  ] },
  { question: "Which best describes your attitude toward risk?", choices: [
    ["Defensive", ["POC"]], ["Cautious", ["POC"]], ["Moderate", []], ["Adventurous", ["MLP"]],
  ] },
  { question: "When launching a new feature, what is your priority?", choices: [
    ["Prioritize speed and refine based on user feedback", ["POC"]], ["Ensure it meets user expectations from the start", ["MVP"]],
    ["Take time to create a feature that is both functional and emotionally appealing", ["MLP"]],
  ] },
  { question: "What best describes your product approach?", choices: [
    ["I don’t make any decisions without seeing data", ["POC"]], ["I like to make educated guesses and adjust", ["MVP"]],
    ["I’ll learn once we go to market", ["MVP"]],
  ] },
  { question: "Regarding user engagement and loyalty, what is your primary focus at release?", choices: [
    ["Providing a functional solution", ["MVP", "MVP"]], ["Building trust through reliable features", ["POC", "POC"]],
    ["Creating a delightful experience that fosters emotional connection", ["MLP", "MLP"]],
  ] },
  { question: "In the face of unexpected challenges at launch, how would you respond?", choices: [
    ["Swift adaptation – quickly pivot strategies to maintain momentum and try again", ["MVP"]],
    ["Analytical assessment – examine the causes and balance features with market readiness", ["MVP"]],
    ["Reflective reevaluation – take a step back and carefully plan the next steps", ["MLP"]],
  ] },
];

export function recommendation(answers: Record<string, string | undefined>) {
  if (!questions.some(({ question }) => answers[question])) return "";
  const scores = { POC: 0, MVP: 0, MLP: 0 };
  for (const { question, choices } of questions) {
    const choice = choices.find(([answer]) => answer === answers[question]);
    if (choice) for (const strategy of choice[1]) scores[strategy]++;
  }
  const highest = Math.max(...Object.values(scores));
  const leaders = (Object.keys(scores) as Strategy[]).filter((strategy) => scores[strategy] === highest);
  return leaders.length === 1 ? strategies[leaders[0]] : "Balanced approach: no single strategy leads";
}
