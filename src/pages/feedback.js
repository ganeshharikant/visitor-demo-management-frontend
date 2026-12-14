import { useEffect, useState } from 'react';
import FeedbackForm from '../components/feedback/FeedbackForm';
import { DEFAULT_QUESTIONS, STORAGE_KEYS } from '../constants/vdms';

export default function FeedbackPage() {
  const [questions, setQuestions] = useState(DEFAULT_QUESTIONS);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.questions);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === 10) {
          setQuestions(parsed);
        }
      }
    } catch {
      // keep defaults
    }
  }, []);

  return (
    <div className="page-wrap feedback-page">
      <h1 className="feedback-page-title">
        Demo Feedback
        <span className="feedback-page-subheading">Print &amp; Pack Tech Expo 2026 | December 19–21</span>
      </h1>
      <FeedbackForm questions={questions} />
    </div>
  );
}
