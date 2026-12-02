import { useEffect, useRef, useState } from 'react';
import formatNumber from '../utils/formatNumber';

function shufflePieces(pieceCount) {
  const pieces = Array.from({ length: pieceCount }, (_, index) => index);
  for (let index = pieces.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [pieces[index], pieces[randomIndex]] = [pieces[randomIndex], pieces[index]];
  }

  if (pieces.every((piece, index) => piece === index)) {
    [pieces[0], pieces[1]] = [pieces[1], pieces[0]];
  }
  return pieces;
}

function JigsawPuzzle({ level, onSolved }) {
  const columns = Math.ceil(Math.sqrt(level.puzzlePieces));
  const rows = Math.ceil(level.puzzlePieces / columns);
  const [pieces, setPieces] = useState(() => shufflePieces(level.puzzlePieces));
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [imageAttempt, setImageAttempt] = useState(0);
  const [imageLoad, setImageLoad] = useState(null);
  const [isReferenceImageOpen, setIsReferenceImageOpen] = useState(false);
  const draggedIndex = useRef(null);
  const closeImageButton = useRef(null);
  const referenceImageButton = useRef(null);
  const solved = useRef(false);
  const imageLoadKey = `${level.image}:${imageAttempt}`;
  const imageStatus = imageLoad?.key === imageLoadKey ? imageLoad.status : 'loading';

  useEffect(() => {
    let isCurrentImage = true;
    const image = new Image();
    const handleLoad = () => {
      if (isCurrentImage) setImageLoad({ key: imageLoadKey, status: 'ready' });
    };
    const handleError = () => {
      if (isCurrentImage) setImageLoad({ key: imageLoadKey, status: 'error' });
    };

    image.onload = handleLoad;
    image.onerror = handleError;
    image.src = level.image;
    if (image.complete) {
      if (image.naturalWidth > 0) handleLoad();
      else handleError();
    }

    return () => {
      isCurrentImage = false;
      image.onload = null;
      image.onerror = null;
    };
  }, [imageAttempt, imageLoadKey, level.image]);

  useEffect(() => {
    if (!isReferenceImageOpen) return undefined;

    closeImageButton.current?.focus();
    function handleEscape(event) {
      if (event.key === 'Escape') {
        setIsReferenceImageOpen(false);
        referenceImageButton.current?.focus();
      }
    }

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isReferenceImageOpen]);

  function swapPieces(firstIndex, secondIndex) {
    if (firstIndex === secondIndex || solved.current) return;

    const nextPieces = [...pieces];
    [nextPieces[firstIndex], nextPieces[secondIndex]] = [
      nextPieces[secondIndex],
      nextPieces[firstIndex],
    ];
    setPieces(nextPieces);
    setSelectedIndex(null);

    if (nextPieces.every((piece, index) => piece === index)) {
      solved.current = true;
      onSolved();
    }
  }

  function handlePieceClick(index) {
    if (selectedIndex === null) {
      setSelectedIndex(index);
      return;
    }
    swapPieces(selectedIndex, index);
  }

  function handleDrop(event, targetIndex) {
    event.preventDefault();
    if (draggedIndex.current !== null) {
      swapPieces(draggedIndex.current, targetIndex);
    }
    draggedIndex.current = null;
  }

  function reshuffle() {
    setPieces(shufflePieces(level.puzzlePieces));
    setSelectedIndex(null);
    solved.current = false;
  }

  return (
    <div className="puzzle-wrap">
      <p className="puzzle-instruction">
        اسحب قطعة وضعها فوق قطعة أخرى لتبديل مكانيهما، أو اضغط على قطعتين.
      </p>
      {imageStatus === 'loading' && (
        <p className="image-load-message" role="status">
          <span className="loading-star" aria-hidden="true">✦</span> جارٍ تحميل صورة اللغز…
        </p>
      )}
      {imageStatus === 'error' && (
        <div className="image-error-message" role="alert">
          <p>تعذّر تحميل الصورة، لذلك لم يبدأ اللغز.</p>
          <button
            className="reference-image-button"
            onClick={() => setImageAttempt((attempt) => attempt + 1)}
            type="button"
          >
            إعادة المحاولة
          </button>
        </div>
      )}
      {imageStatus === 'ready' && (
        <>
          <button
            aria-expanded={isReferenceImageOpen}
            aria-haspopup="dialog"
            className="reference-image-button"
            onClick={() => setIsReferenceImageOpen(true)}
            ref={referenceImageButton}
            type="button"
          >
            عرض الصورة كاملة
          </button>
          <div
            className="puzzle-board"
            style={{
              '--puzzle-columns': columns,
              '--puzzle-rows': rows,
              aspectRatio: `${level.imageWidth} / ${level.imageHeight}`,
            }}
            aria-label={`لغز فيه ${formatNumber(level.puzzlePieces)} قطع`}
          >
            {pieces.map((piece, index) => {
              const row = Math.floor(piece / columns);
              const column = piece % columns;
              const positionX = columns === 1 ? 0 : (column / (columns - 1)) * 100;
              const positionY = rows === 1 ? 0 : (row / (rows - 1)) * 100;

              return (
                <button
                  aria-label={`القطعة ${formatNumber(piece + 1)}، مكانها ${formatNumber(index + 1)}`}
                  aria-pressed={selectedIndex === index}
                  className={`puzzle-piece${selectedIndex === index ? ' puzzle-piece--selected' : ''}`}
                  draggable
                  key={index}
                  onClick={() => handlePieceClick(index)}
                  onDragStart={(event) => {
                    draggedIndex.current = index;
                    event.dataTransfer.effectAllowed = 'move';
                    event.dataTransfer.setData('text/plain', String(index));
                  }}
                  onDragEnd={() => {
                    draggedIndex.current = null;
                  }}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => handleDrop(event, index)}
                  style={{
                    backgroundImage: `url("${level.image}")`,
                    backgroundSize: `${columns * 100}% ${rows * 100}%`,
                    backgroundPosition: `${positionX}% ${positionY}%`,
                  }}
                  type="button"
                />
              );
            })}
          </div>
          <button className="text-button" onClick={reshuffle} type="button">
            إعادة خلط القطع
          </button>
        </>
      )}
      {isReferenceImageOpen && (
        <div
          className="image-preview-backdrop"
          onClick={() => {
            setIsReferenceImageOpen(false);
            referenceImageButton.current?.focus();
          }}
        >
          <section
            aria-labelledby="reference-image-title"
            aria-modal="true"
            className="image-preview-dialog"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
          >
            <div className="image-preview-heading">
              <h3 id="reference-image-title">الصورة كاملة</h3>
              <button
                aria-label="إغلاق الصورة"
                className="image-preview-close"
                onClick={() => {
                  setIsReferenceImageOpen(false);
                  referenceImageButton.current?.focus();
                }}
                ref={closeImageButton}
                type="button"
              >
                إغلاق
              </button>
            </div>
            <img
              alt={level.imageAlt}
              className="reference-image"
              src={level.image}
            />
          </section>
        </div>
      )}
    </div>
  );
}

export default JigsawPuzzle;
