import React, { useState } from 'react';
import { Person } from '../types';

interface PersonCardProps {
  person: Person;
}

const PersonCard: React.FC<PersonCardProps> = ({ person }) => {
  const [imageError, setImageError] = useState(false);
  const displayHobbies = person.hobbies.slice(0, 2);
  const remainingCount = person.hobbies.length - 2;

  // Generate initials for fallback
  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  // Generate a consistent background color based on the person's name
  const getAvatarColor = (firstName: string, lastName: string) => {
    const colors = [
      'bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-pink-500',
      'bg-indigo-500', 'bg-red-500', 'bg-yellow-500', 'bg-teal-500'
    ];
    const nameSum = firstName.length + lastName.length;
    return colors[nameSum % colors.length];
  };

  const handleImageError = () => {
    setImageError(true);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4 border border-gray-200 hover:shadow-lg transition-shadow">
      <div className="flex items-start space-x-3">
        {!imageError ? (
          <img
            src={person.avatar}
            alt={`${person.first_name} ${person.last_name}`}
            className="w-12 h-12 rounded-full object-cover flex-shrink-0"
            onError={handleImageError}
            loading="lazy"
          />
        ) : (
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold text-sm flex-shrink-0 ${getAvatarColor(person.first_name, person.last_name)}`}
          >
            {getInitials(person.first_name, person.last_name)}
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start">
            <h3 className="text-lg font-semibold text-gray-900 truncate">
              {person.first_name} {person.last_name}
            </h3>
          </div>

          <div className="flex justify-between items-center mt-1">
            <span className="text-sm text-gray-600">{person.nationality}</span>
            <span className="text-sm text-gray-600">{person.age}</span>
          </div>

          <div className="mt-3">
            {displayHobbies.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {displayHobbies.map((hobby, index) => (
                  <span
                    key={index}
                    className="inline-block px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded"
                  >
                    {hobby}
                  </span>
                ))}
                {remainingCount > 0 && (
                  <span className="inline-block px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
                    +{remainingCount}
                  </span>
                )}
              </div>
            )}
            {person.hobbies.length === 0 && (
              <span className="text-xs text-gray-400 italic">No hobbies listed</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PersonCard;