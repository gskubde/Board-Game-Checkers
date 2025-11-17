import React, { useEffect } from 'react';
import { UserFeedback } from '../domain/types';

interface ToastProps {
  feedback: UserFeedback;
  onClose: () => void;
}

/**
 * Toast component - Displays toast notifications for user feedback
 * Requirements: 3.3, 4.5
 */
const Toast: React.FC<ToastProps> = ({ feedback, onClose }) => {
  useEffect(() => {
    if (feedback.duration) {
      const timer = setTimeout(() => {
        onClose();
      }, feedback.duration);

      return () => clearTimeout(timer);
    }
  }, [feedback.duration, onClose]);

  /**
   * Get icon based on feedback type
   */
  const getIcon = (): string => {
    switch (feedback.type) {
      case 'error':
        return '❌';
      case 'warning':
        return '⚠️';
      case 'success':
        return '✅';
      case 'info':
        return 'ℹ️';
      default:
        return '📢';
    }
  };

  /**
   * Get color classes based on feedback type
   */
  const getColorClasses = (): string => {
    switch (feedback.type) {
      case 'error':
        return 'bg-red-500 border-red-700 text-white';
      case 'warning':
        return 'bg-yellow-500 border-yellow-700 text-white';
      case 'success':
        return 'bg-green-500 border-green-700 text-white';
      case 'info':
        return 'bg-blue-500 border-blue-700 text-white';
      default:
        return 'bg-gray-500 border-gray-700 text-white';
    }
  };

  return (
    <div
      className={`
        fixed top-4 right-4 z-50 
        max-w-md w-auto
        ${getColorClasses()}
        border-2 rounded-lg shadow-2xl
        p-4 pr-12
        animate-fade-in
        transform transition-all duration-300
      `}
      role="alert"
      aria-live="assertive"
    >
      <div className="flex items-center gap-3">
        <span className="text-2xl">{getIcon()}</span>
        <p className="font-semibold text-sm sm:text-base">{feedback.message}</p>
      </div>
      
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-2 right-2 text-white hover:text-gray-200 transition-colors p-1"
        aria-label="Close notification"
      >
        <svg
          className="w-5 h-5"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path d="M6 18L18 6M6 6l12 12"></path>
        </svg>
      </button>
    </div>
  );
};

export default Toast;
