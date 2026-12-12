"use client";

import { useState } from "react";
import { questions, recommendation } from "@goji/backend/product-compass";
import EmailForm, { ContactFields } from "@/components/forms/EmailForm";

export default function ProductCompassQuiz() {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const result = recommendation(answers);

  return (
    <EmailForm kind="quiz" submitLabel="Send my answers" confirmation={`Your answers were submitted.${result ? ` Your recommendation: ${result}.` : ""}`}>
      {questions.map(({ question, choices }, index) => (
        <label key={question}>{index + 1}. {question}
          <select name={question} value={answers[question] ?? ""} onChange={({ target: { value } }) => setAnswers({ ...answers, [question]: value })}>
            <option value="">Select an answer or skip</option>
            {choices.map(([answer]) => <option key={answer}>{answer}</option>)}
          </select>
        </label>
      ))}
      {result && <p><strong>Your recommendation:</strong> {result}.</p>}
      <ContactFields />
      <label>Company (optional)<input name="Company" autoComplete="organization" maxLength={200} /></label>
    </EmailForm>
  );
}
