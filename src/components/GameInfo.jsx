import { useState, useEffect } from 'react';
import { DifficultySelector } from './DifficultySelector';
import { getBestScore } from '../utils/scoreStorage';
import { buildShareText } from '../utils/shareText';

export function GameInfo({ 
  puzzleData, 
  currentDistance, 
  efficiency, 
  selectedDifficulty, 
  onDifficultyChange,
  gameComplete,
  attempts,
  theme,
  onShowStatistics
}) {
  const [shareCopied, setShareCopied] = useState(false);
  const [bestScore, setBestScore] = useState(null);

  useEffect(() => {
    if (puzzleData) {
      const cleanDate = puzzleData.date.replace(' (Test)', '');
      const best = getBestScore(cleanDate, selectedDifficulty);
      setBestScore(best);
    } else {
      setBestScore(null);
    }
  }, [puzzleData, selectedDifficulty]);

  const handleShare = async () => {
    if (!puzzleData || !gameComplete) return;

    const shareText = buildShareText({ puzzleData, difficulty: selectedDifficulty, efficiency });

    try {
      await navigator.clipboard.writeText(shareText);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = shareText;
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        setShareCopied(true);
        setTimeout(() => setShareCopied(false), 2000);
      } catch (fallbackErr) {
        console.error('Fallback copy failed:', fallbackErr);
      }
      document.body.removeChild(textArea);
    }
  };

  if (!puzzleData) {
    return (
      <div className="game-info">
        <div className="info-item">
          <span className="label">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="game-info">
      <div className="info-item">
        <span className="label">Date:</span>
        <span>{puzzleData.date}</span>
      </div>
      <div className="info-item difficulty-item">
        <DifficultySelector
          selectedDifficulty={selectedDifficulty}
          onDifficultyChange={onDifficultyChange}
          theme={theme}
        />
      </div>
      <div className="info-item">
        <span className="label">Your route:</span>
        <span>{currentDistance.toFixed(2)}</span>
      </div>
      <div className="info-item">
        <span className="label">Shortest:</span>
        <span>{puzzleData.optimal_distance.toFixed(2)}</span>
      </div>
      <div className="info-item">
        <span className="label">Efficiency:</span>
        <span>{efficiency}</span>
      </div>
      {bestScore && (
        <div className="info-item">
          <span className="label">Best:</span>
          <span className="best-score-display">{bestScore.efficiency}</span>
        </div>
      )}
      <div className="info-item share-item">
        {gameComplete && (
          <button
            className="btn btn-share"
            onClick={handleShare}
            title="Share your score"
          >
            {shareCopied ? '✓ Copied!' : 'Share'}
          </button>
        )}
        <button
          className="btn btn-secondary btn-stats"
          onClick={onShowStatistics}
          title="View statistics"
        >
          📊 Stats
        </button>
      </div>
    </div>
  );
}

