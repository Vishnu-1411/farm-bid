import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

export default function CountdownTimer({ targetDate, compact = false, onExpire }) {
  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  function calculateTimeLeft() {
    const difference = new Date(targetDate) - new Date();
    if (difference <= 0) {
      return null;
    }

    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((difference / 1000 / 60) % 60);
    const seconds = Math.floor((difference / 1000) % 60);

    return { total: difference, days, hours, minutes, seconds };
  }

  useEffect(() => {
    const timer = setInterval(() => {
      const calculated = calculateTimeLeft();
      setTimeLeft(calculated);
      if (!calculated) {
        clearInterval(timer);
        if (onExpire) onExpire();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  if (!timeLeft) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-600">
        <Clock className="w-3.5 h-3.5" />
        Auction Ended
      </span>
    );
  }

  const isUrgent = timeLeft.total < 3600 * 1000; // Less than 1 hour

  if (compact) {
    return (
      <span
        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
          isUrgent ? 'bg-red-50 text-coral border border-coral/30' : 'bg-forest-50 text-forest-800'
        }`}
      >
        <Clock className="w-3 h-3 animate-pulse text-current" />
        {timeLeft.days > 0 && `${timeLeft.days}d `}
        {String(timeLeft.hours).padStart(2, '0')}:
        {String(timeLeft.minutes).padStart(2, '0')}:
        {String(timeLeft.seconds).padStart(2, '0')}
      </span>
    );
  }

  return (
    <div className="flex items-center gap-2">
      {timeLeft.days > 0 && (
        <div className="flex flex-col items-center bg-forest-900/5 px-2.5 py-1 rounded-lg min-w-[42px] border border-forest-900/10">
          <span className="text-sm font-bold font-display text-forest-900">{timeLeft.days}</span>
          <span className="text-[10px] uppercase tracking-wider text-forest-600 font-medium">Days</span>
        </div>
      )}
      <div className="flex flex-col items-center bg-forest-900/5 px-2.5 py-1 rounded-lg min-w-[42px] border border-forest-900/10">
        <span className={`text-sm font-bold font-display ${isUrgent ? 'text-coral' : 'text-forest-900'}`}>
          {String(timeLeft.hours).padStart(2, '0')}
        </span>
        <span className="text-[10px] uppercase tracking-wider text-forest-600 font-medium">Hrs</span>
      </div>
      <div className="flex flex-col items-center bg-forest-900/5 px-2.5 py-1 rounded-lg min-w-[42px] border border-forest-900/10">
        <span className={`text-sm font-bold font-display ${isUrgent ? 'text-coral' : 'text-forest-900'}`}>
          {String(timeLeft.minutes).padStart(2, '0')}
        </span>
        <span className="text-[10px] uppercase tracking-wider text-forest-600 font-medium">Min</span>
      </div>
      <div className="flex flex-col items-center bg-forest-900/5 px-2.5 py-1 rounded-lg min-w-[42px] border border-forest-900/10">
        <span className="text-sm font-bold font-display text-coral animate-pulse">
          {String(timeLeft.seconds).padStart(2, '0')}
        </span>
        <span className="text-[10px] uppercase tracking-wider text-forest-600 font-medium">Sec</span>
      </div>
    </div>
  );
}
