import { useState } from 'react';
import { buildShareText } from '../utils/shareText';

export function WinMessage({ 
  efficiency, 
  isVisible, 
  theme, 
  puzzleData, 
  currentDistance, 
  attempts, 
  selectedDifficulty,
  onClose,
  onTryAgain,
  onDifficultyChange
}) {
  const [shareCopied, setShareCopied] = useState(false);

  const handleShare = async () => {
    if (!puzzleData) return;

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

  const handleClose = () => {
    if (onClose) {
      onClose(false);
    }
  };

  const handleNextDifficulty = () => {
    if (selectedDifficulty === 'easy' && onDifficultyChange) {
      onDifficultyChange('medium');
      if (onClose) {
        onClose(false);
      }
    } else if (selectedDifficulty === 'medium' && onDifficultyChange) {
      onDifficultyChange('hard');
      if (onClose) {
        onClose(false);
      }
    }
  };

  // Determine if we should show next difficulty prompt
  const showNextDifficultyPrompt = selectedDifficulty === 'easy' || selectedDifficulty === 'medium';
  const nextDifficulty = selectedDifficulty === 'easy' ? 'Medium' : selectedDifficulty === 'medium' ? 'Hard' : null;

  if (!isVisible) return null;

  return (
    <div className="win-message-overlay" onClick={handleClose}>
      <div className="win-message-modal" onClick={(e) => e.stopPropagation()}>
        <div className="win-message-header">
          <h2>{theme.winMessage.title}</h2>
          <button
            className="win-message-close"
            onClick={handleClose}
            aria-label="Close win message"
          >
            ×
          </button>
        </div>
        <div className="win-message-content">
          <p>{theme.winMessage.description}</p>
          <p className="efficiency-result">{theme.winMessage.efficiencyLabel} <span>{efficiency}</span></p>
          {puzzleData && (
            <div className="win-message-stats">
              <div className="win-stat-item">
                <span className="win-stat-label">Your route:</span>
                <span>{currentDistance.toFixed(2)}</span>
              </div>
              <div className="win-stat-item">
                <span className="win-stat-label">Shortest route:</span>
                <span>{puzzleData.optimal_distance.toFixed(2)}</span>
              </div>
              {attempts > 0 && (
                <div className="win-stat-item">
                  <span className="win-stat-label">Attempts:</span>
                  <span>{attempts}</span>
                </div>
              )}
            </div>
          )}
          <div className="win-message-actions">
            <button
              className="btn btn-secondary"
              onClick={onTryAgain}
              title="Try again"
            >
              Try Again
            </button>
            <button
              className="btn btn-share"
              onClick={handleShare}
              title="Share your score"
            >
              {shareCopied ? '✓ Copied!' : 'Share'}
            </button>
          </div>
          {showNextDifficultyPrompt && (
            <div className="win-message-difficulty-prompt">
              <p>Ready for a bigger challenge?</p>
              <button
                className="btn btn-primary"
                onClick={handleNextDifficulty}
                title={`Try ${nextDifficulty} difficulty`}
              >
                Try {nextDifficulty} Difficulty
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

