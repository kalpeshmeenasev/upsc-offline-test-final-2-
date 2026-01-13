"use client";

import { useEffect, useState } from "react";

type Question = {
  id: number;
  question: string;
  options: string[];
  answer: number; // correct option index
};

export default function Home() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [time, setTime] = useState(2 * 60 * 60); // 2 hours

  const [questionPdf, setQuestionPdf] = useState<File | null>(null);
  const [solutionPdf, setSolutionPdf] = useState<File | null>(null);

  /* ================= TIMER ================= */
  useEffect(() => {
    if (submitted || questions.length === 0) return;
    if (time <= 0) {
      setSubmitted(true);
      return;
    }
    const t = setInterval(() => setTime((p) => p - 1), 1000);
    return () => clearInterval(t);
  }, [time, submitted, questions]);

  /* ================= LOAD JSON ================= */
  const loadJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result as string);
        setQuestions(data);
        setAnswers(Array(data.length).fill(null));
        setSubmitted(false);
        setTime(2 * 60 * 60);
      } catch {
        alert("Invalid questions.json file");
      }
    };
    reader.readAsText(file);
  };

  /* ================= RESULT ================= */
  if (submitted) {
    let correct = 0,
      wrong = 0,
      attempted = 0;

    answers.forEach((a, i) => {
      if (a === null) return;
      attempted++;
      if (a === questions[i].answer) correct++;
      else wrong++;
    });

    const score = correct * 2 - wrong * 0.66;
    const accuracy = attempted ? (correct / attempted) * 100 : 0;

    return (
      <main style={{ padding: 20, maxWidth: 900, margin: "auto" }}>
        <h2>📊 Final Result</h2>
        <p>Attempted: {attempted}</p>
        <p>Correct: {correct}</p>
        <p>Wrong: {wrong}</p>
        <p>Score: {score.toFixed(2)}</p>
        <p>Accuracy: {accuracy.toFixed(2)}%</p>

        {solutionPdf && (
          <p>
            <a href={URL.createObjectURL(solutionPdf)} target="_blank">
              📘 View Answer / Solution PDF
            </a>
          </p>
        )}
      </main>
    );
  }

  /* ================= SETUP SCREEN ================= */
  if (questions.length === 0) {
    return (
      <main style={{ padding: 20, maxWidth: 700, margin: "auto" }}>
        <h2>UPSC Test Setup</h2>

        <p><b>1️⃣ Upload questions.json</b></p>
        <input
          type="file"
          accept="application/json"
          onChange={(e) =>
            e.target.files && loadJson(e.target.files[0])
          }
        />

        <p style={{ marginTop: 20 }}><b>2️⃣ Upload Question PDF</b></p>
        <input
          type="file"
          accept="application/pdf"
          onChange={(e) =>
            setQuestionPdf(e.target.files?.[0] || null)
          }
        />

        <p style={{ marginTop: 20 }}><b>3️⃣ Upload Answer / Solution PDF</b></p>
        <input
          type="file"
          accept="application/pdf"
          onChange={(e) =>
            setSolutionPdf(e.target.files?.[0] || null)
          }
        />

        {questionPdf && (
          <p>
            <a href={URL.createObjectURL(questionPdf)} target="_blank">
              📄 Open Question PDF
            </a>
          </p>
        )}
      </main>
    );
  }

  /* ================= TEST SCREEN ================= */
  return (
    <main style={{ padding: 20, maxWidth: 900, margin: "auto" }}>
      <h3>
        Time Left: {Math.floor(time / 60)}:
        {String(time % 60).padStart(2, "0")}
      </h3>

      {questions.map((q, qi) => (
        <div key={q.id} style={{ marginBottom: 25 }}>
          <b>
            Q{qi + 1}. {q.question}
          </b>

          {q.options.map((op, oi) => (
            <div key={oi}>
              <label>
                <input
                  type="radio"
                  name={`q-${qi}`}
                  checked={answers[qi] === oi}
                  onChange={() => {
                    const arr = [...answers];
                    arr[qi] = oi;
                    setAnswers(arr);
                  }}
                />{" "}
                {op}
              </label>
            </div>
          ))}
        </div>
      ))}

      <button onClick={() => setSubmitted(true)}>
        Submit Test
      </button>
    </main>
  );
}