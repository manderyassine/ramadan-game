import formatNumber from '../utils/formatNumber';

function LevelMap({ levels, completedLevels, onSelectLevel }) {
  const unlockedLevel = Math.min(completedLevels.length + 1, levels.length);

  return (
    <section className="level-map card">
      <div className="section-heading">
        <div>
          <p className="eyebrow">رحلتك</p>
          <h2>اختر مرحلة</h2>
        </div>
        <p className="map-hint">أكمل اللغز وأجب عن سؤاله لفتح المرحلة التالية.</p>
      </div>

      <div className="level-grid" aria-label="اختيار المرحلة">
        {levels.map((level) => {
          const isComplete = completedLevels.includes(level.id);
          const isLocked = level.id > unlockedLevel;
          const status = isComplete ? 'completed' : isLocked ? 'locked' : 'ready';

          return (
            <button
              className={`level-button level-button--${status}`}
              type="button"
              key={level.id}
              disabled={isLocked}
              onClick={() => onSelectLevel(level.id)}
              aria-label={`المرحلة ${formatNumber(level.id)}: ${isComplete ? 'مكتملة' : isLocked ? 'مغلقة' : 'جاهزة للعب'}`}
              title={level.title}
            >
              {isComplete ? '✓' : isLocked ? '🔒' : formatNumber(level.id)}
            </button>
          );
        })}
      </div>

      <div className="map-footer">
        <span className="legend-dot legend-dot--done" /> مكتملة
        <span className="legend-dot legend-dot--ready" /> جاهزة
        <span className="legend-dot legend-dot--locked" /> مغلقة
      </div>
    </section>
  );
}

export default LevelMap;
