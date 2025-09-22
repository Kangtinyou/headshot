
import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="text-center">
      <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-brand-secondary to-brand-primary">
        AI Professional Headshot Generator
      </h1>
      <p className="mt-4 max-w-2xl mx-auto text-lg text-neutral-200">
        Upload a photo, choose a style, and create a perfect studio-quality headshot in seconds.
      </p>
    </header>
  );
};
