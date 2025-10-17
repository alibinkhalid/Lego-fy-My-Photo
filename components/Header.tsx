
import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="bg-gray-800 shadow-lg">
      <div className="container mx-auto px-4 py-4 flex items-center">
        <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-lego-red rounded-sm"></div>
            <div className="w-4 h-4 bg-lego-yellow rounded-sm"></div>
            <div className="w-4 h-4 bg-lego-blue rounded-sm"></div>
            <div className="w-4 h-4 bg-lego-green rounded-sm"></div>
        </div>
        <h1 className="text-2xl font-bold ml-4 tracking-wider">
          LEGO-fy My Photo
        </h1>
      </div>
    </header>
  );
};
