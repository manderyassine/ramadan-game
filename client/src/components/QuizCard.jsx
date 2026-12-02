import { useState } from 'react';

function QuizCard({ level, onCorrectAnswer, onContinue }) {
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  async function checkAnswer() {
    if (selectedAnswer === null || isSubmitting) return;

    setFeedback('');
    setIsSubmitting(true);
    try {
      const result = await onCorrectAnswer(selectedAnswer);
      if (!result.correct) {
        throw new Error('تعذّر التحقق من إجابتك. حاول مرة أخرى.');
      }
      setIsCorrect(true);
    } catch (error) {
      setFeedback(
        error.status === 422
          ? 'إجابة غير صحيحة. حاول مرة أخرى.'
          : error.message,
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="quiz-card" aria-labelledby="quiz-question">
      <p className="eyebrow">التحدّي الأخير</p>
      <h2 id="quiz-question">{level.question}</h2>
      <div className="answer-list">
        {level.answers.map((answer, index) => (
          <button
            aria-pressed={selectedAnswer === index}
            className={`answer-option${selectedAnswer === index ? ' answer-option--selected' : ''}`}
            disabled={isCorrect}
            key={answer}
            onClick={() => {
              setSelectedAnswer(index);
              setFeedback('');
            }}
            type="button"
          >
            <span className="answer-letter">{['أ', 'ب', 'ج', 'د'][index]}</span>
            <span>{answer}</span>
          </button>
        ))}
      </div>
      {isCorrect && (
        <div className="quiz-success" role="status">
          <strong>إجابة صحيحة! أحسنت!</strong>
          <p>تم حفظ تقدّمك.</p>
          <p>{level.explanation}</p>
        </div>
      )}
      {!isCorrect && feedback && (
        <p className="quiz-feedback" role="alert">
          {feedback}
        </p>
      )}
      <button
        className="primary-button quiz-submit"
        disabled={isCorrect ? false : selectedAnswer === null || isSubmitting}
        onClick={isCorrect ? onContinue : checkAnswer}
        type="button"
      >
        {isCorrect ? 'متابعة' : isSubmitting ? 'جارٍ التحقّق من إجابتك…' : 'تحقّق من الإجابة'}
      </button>
    </section>
  );
}

export default QuizCard;
