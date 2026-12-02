import formatNumber from '../utils/formatNumber';

function ProgressBar({ completedLevels, totalLevels }) {
  const percentage = Math.round((completedLevels / totalLevels) * 100);

  return (
    <div className="progress-summary">
      <div className="progress-label">
        <span>مغامرتك</span>
        <span>
          أكملت {formatNumber(completedLevels)} من {formatNumber(totalLevels)} مرحلة
        </span>
      </div>
      <div
        className="progress-track"
        role="progressbar"
        aria-label="التقدّم في اللعبة"
        aria-valuemin={0}
        aria-valuemax={totalLevels}
        aria-valuenow={completedLevels}
      >
        <span className="progress-fill" style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}

export default ProgressBar;
