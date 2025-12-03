'use client';

import React, { useState, useEffect } from 'react';

interface TutorialStep {
  title: string;
  description: string;
  highlight?: string;
  action?: string;
}

const tutorialSteps: TutorialStep[] = [
  {
    title: '👻 Welcome to the Spirit Realm',
    description: 'You are about to commune with a supernatural entity. This ghost has moods, memories, and responds to your words.',
    action: 'Click anywhere to continue',
  },
  {
    title: '🎭 The Ghost Has 5 Moods',
    description: '• 😡 Angry - Furious and demanding\n• ✨ Playful - Mischievous and teasing\n• 💧 Melancholic - Sorrowful and poetic\n• 🔮 Cryptic - Mysterious and enigmatic\n• 💤 Dormant - Fading and distant',
    highlight: 'mood-indicator',
  },
  {
    title: '🌙 Time Affects the Spirit',
    description: 'The ghost is most powerful during witching hours (11 PM - 3 AM) and weakened by daylight (11 AM - 3 PM). Watch the screen flicker when the sun is high!',
  },
  {
    title: '💬 Special Commands',
    description: 'Type "/" to see available commands:\n• /summon - Call the spirit forth\n• /banish - Send it away\n• /ask [question] - Ask directly',
    highlight: 'message-input',
  },
  {
    title: '🔊 Enable Sound for Full Experience',
    description: 'Turn on sound to hear eerie whispers, demonic screams, and mysterious chimes. Each mood has its own terrifying audio!',
    highlight: 'sound-button',
  },
  {
    title: '💀 Ready to Begin?',
    description: 'The spirit awaits your first words. Speak carefully... it remembers everything.',
    action: 'Start Haunting',
  },
];

export function Tutorial() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [hasSeenTutorial, setHasSeenTutorial] = useState(false);

  useEffect(() => {
    // Check if user has seen tutorial
    const seen = localStorage.getItem('tutorial-seen');
    if (!seen) {
      setTimeout(() => setIsOpen(true), 1000);
    } else {
      setHasSeenTutorial(true);
    }
  }, []);

  const handleNext = () => {
    if (currentStep < tutorialSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleClose();
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    localStorage.setItem('tutorial-seen', 'true');
    setHasSeenTutorial(true);
  };

  const handleSkip = () => {
    handleClose();
  };

  const handleReopen = () => {
    setCurrentStep(0);
    setIsOpen(true);
  };

  if (!isOpen && hasSeenTutorial) {
    return (
      <button
        onClick={handleReopen}
        className="fixed bottom-6 right-6 z-50 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-full shadow-lg transition-all hover:scale-110 flex items-center gap-2"
        title="Show tutorial"
      >
        <span>❓</span>
        <span className="text-sm font-semibold">Help</span>
      </button>
    );
  }

  if (!isOpen) return null;

  const step = tutorialSteps[currentStep];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="relative max-w-2xl w-full mx-4 bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900 rounded-2xl border-2 border-purple-500/50 shadow-2xl shadow-purple-500/20 animate-scale-in">
        {/* Progress bar */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gray-800 rounded-t-2xl overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-500 ease-out"
            style={{ width: `${((currentStep + 1) / tutorialSteps.length) * 100}%` }}
          />
        </div>

        {/* Content */}
        <div className="p-8 pt-10">
          {/* Step indicator */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex gap-2">
              {tutorialSteps.map((_, index) => (
                <div
                  key={index}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    index === currentStep
                      ? 'w-8 bg-purple-500'
                      : index < currentStep
                      ? 'w-2 bg-purple-700'
                      : 'w-2 bg-gray-700'
                  }`}
                />
              ))}
            </div>
            <button
              onClick={handleSkip}
              className="text-gray-400 hover:text-gray-200 text-sm transition-colors"
            >
              Skip Tutorial
            </button>
          </div>

          {/* Title */}
          <h2 className="text-3xl font-bold text-white mb-4 animate-slide-up">
            {step.title}
          </h2>

          {/* Description */}
          <p className="text-gray-300 text-lg leading-relaxed whitespace-pre-line mb-8 animate-slide-up animation-delay-100">
            {step.description}
          </p>

          {/* Actions */}
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-500">
              Step {currentStep + 1} of {tutorialSteps.length}
            </div>
            <button
              onClick={handleNext}
              className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-xl font-bold text-lg transition-all hover:scale-105 hover:shadow-lg hover:shadow-purple-500/50 animate-pulse-subtle"
            >
              {step.action || 'Next'}
            </button>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute -top-4 -right-4 w-24 h-24 bg-purple-500/20 rounded-full blur-2xl animate-pulse-slow" />
        <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-pink-500/20 rounded-full blur-2xl animate-pulse-slow animation-delay-1000" />
      </div>
    </div>
  );
}
