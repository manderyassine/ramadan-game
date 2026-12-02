import { useState } from 'react';
import JigsawPuzzle from './JigsawPuzzle';
import QuizCard from './QuizCard';
import formatNumber from '../utils/formatNumber';

function GameLevel({ level, alreadyCompleted, onBack, onComplete, onNext, isFinalLevel }) {
  const [stage, setStage] = useState('preview');
  const [wasAlreadyCompleted, setWasAlreadyCompleted] = useState(alreadyCompleted);
  const [previewAttempt, setPreviewAttempt] = useState(0);
  const [previewImageStatus, setPreviewImageStatus] = useState('loading');

  async function handleCorrectAnswer(answerIndex) {
    const result = await onComplete(level.id, answerIndex);
    setWasAlreadyCompleted(result.alreadyCompleted);
    return result;
  }

  return (
    <section className="game-level">
      <div className="game-level-heading">
        <button className="back-button" onClick={onBack} type="button">
          <span aria-hidden="true">→</span> كلّ المراحل
        </button>
        <div className="level-title">
          <span className="eyebrow">المرحلة {formatNumber(level.id)}</span>
          <h2>{level.title}</h2>
        </div>
        <div className="stage-indicator" aria-label={`الخطوة ${formatNumber(stage === 'preview' ? 1 : stage === 'puzzle' ? 2 : 3)} من ${formatNumber(3)}`}>
          <span className={stage === 'preview' ? 'is-current' : 'is-done'}>1</span>
          <i />
          <span className={stage === 'puzzle' ? 'is-current' : stage === 'quiz' || stage === 'complete' ? 'is-done' : ''}>2</span>
          <i />
          <span className={stage === 'quiz' ? 'is-current' : stage === 'complete' ? 'is-done' : ''}>3</span>
        </div>
      </div>

      <div className="game-card card">
        {stage === 'preview' && (
          <div className="preview-stage">
            <p className="eyebrow">الخطوة 1 · تأمّل الصورة</p>
            <h3>تأمّل الصورة جيدًا يا بطل الألغاز!</h3>
            <p className="stage-copy">خذ وقتك؛ ستعيد تركيب الصورة نفسها في اللغز.</p>
            <figure className="preview-frame">
              <img
                alt={level.imageAlt}
                key={previewAttempt}
                onError={() => setPreviewImageStatus('error')}
                onLoad={() => setPreviewImageStatus('ready')}
                src={level.image}
                width={level.imageWidth}
                height={level.imageHeight}
              />
            </figure>
            {previewImageStatus === 'loading' && (
              <p className="image-load-message" role="status">جارٍ تحميل الصورة…</p>
            )}
            {previewImageStatus === 'error' && (
              <div className="image-error-message" role="alert">
                <p>تعذّر تحميل الصورة. تحقّق من الاتصال ثم أعد المحاولة.</p>
                <button
                  className="reference-image-button"
                  onClick={() => {
                    setPreviewImageStatus('loading');
                    setPreviewAttempt((attempt) => attempt + 1);
                  }}
                  type="button"
                >
                  إعادة تحميل الصورة
                </button>
              </div>
            )}
            <button
              className="primary-button"
              disabled={previewImageStatus !== 'ready'}
              onClick={() => setStage('puzzle')}
              type="button"
            >
              أنا مستعد لبدء اللغز <span aria-hidden="true">←</span>
            </button>
          </div>
        )}

        {stage === 'puzzle' && (
          <div className="puzzle-stage">
            <p className="eyebrow">الخطوة 2 · أعد تركيب الصورة</p>
            <h3>هل تستطيع إعادة تركيب الصورة؟</h3>
            <JigsawPuzzle
              key={level.id}
              level={level}
              onSolved={() => setStage('quiz')}
            />
          </div>
        )}

        {stage === 'quiz' && (
          <div className="quiz-stage">
            <div className="solved-badge" role="status">أكملت اللغز! أحسنت!</div>
            <QuizCard
              level={level}
              onContinue={() => setStage('complete')}
              onCorrectAnswer={handleCorrectAnswer}
            />
          </div>
        )}

        {stage === 'complete' && (
          <div className="complete-stage">
            <div className="celebration-icon" aria-hidden="true">🌙✨</div>
            <p className="eyebrow">{wasAlreadyCompleted ? 'أعدت لعب هذه المرحلة' : 'اكتملت المرحلة'}</p>
            <h3>{isFinalLevel ? 'أكملت المراحل الثلاثين كلها!' : 'عمل رائع يا بطل الألغاز!'}</h3>
            <p className="stage-copy">
              {wasAlreadyCompleted
                ? 'نقاطك السابقة محفوظة. اختر مرحلة أخرى عندما تكون مستعدًا.'
                : isFinalLevel
                  ? 'أكملت تحدّي ألغاز رمضان. عيد مبارك!'
                  : 'إجابتك صحيحة، وقد حُفظ تقدّمك.'}
            </p>
            <button className="primary-button" onClick={onNext} type="button">
              {isFinalLevel ? 'عرض جميع المراحل' : 'الانتقال إلى المرحلة التالية'} <span aria-hidden="true">←</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default GameLevel;
