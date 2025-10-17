
import React from 'react';

interface ImageCardProps {
  title: string;
  children: React.ReactNode;
}

export const ImageCard: React.FC<ImageCardProps> = ({ title, children }) => {
  return (
    <div className="bg-gray-800/50 p-6 rounded-xl shadow-2xl border border-gray-700">
      <h2 className="text-xl font-semibold mb-4 text-center text-lego-yellow">{title}</h2>
      {children}
    </div>
  );
};
