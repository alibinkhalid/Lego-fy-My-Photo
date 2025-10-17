import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-800 mt-8 py-4">
      <div className="container mx-auto px-4 text-center text-gray-400 text-sm">
        <p>Developed by Ali Bin Khalid</p>
        <p>&copy; {new Date().getFullYear()} LEGO-fy My Photo. All Rights Reserved.</p>
      </div>
    </footer>
  );
};