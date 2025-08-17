import React from 'react';
import { FilterItem } from '../types';

interface FilterSidebarProps {
  hobbies: FilterItem[];
  nationalities: FilterItem[];
  selectedHobbies: string[];
  selectedNationalities: string[];
  onHobbyToggle: (hobby: string) => void;
  onNationalityToggle: (nationality: string) => void;
  onClearFilters: () => void;
}

const FilterSidebar: React.FC<FilterSidebarProps> = ({
  hobbies,
  nationalities,
  selectedHobbies,
  selectedNationalities,
  onHobbyToggle,
  onNationalityToggle,
  onClearFilters
}) => {
  const hasActiveFilters = selectedHobbies.length > 0 || selectedNationalities.length > 0;

  return (
    <div className="w-80 bg-white rounded-lg shadow-md p-6 h-fit">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            Clear All
          </button>
        )}
      </div>
      
      {/* Hobbies Section */}
      <div className="mb-6">
        <h4 className="text-md font-medium text-gray-700 mb-3">
          Top Hobbies ({selectedHobbies.length} selected)
        </h4>
        <div className="max-h-64 overflow-y-auto space-y-2">
          {hobbies.map((hobby) => (
            <label key={hobby.name} className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedHobbies.includes(hobby.name)}
                onChange={() => onHobbyToggle(hobby.name)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700 flex-1">{hobby.name}</span>
              <span className="text-xs text-gray-500">({hobby.count})</span>
            </label>
          ))}
        </div>
      </div>
      
      {/* Nationalities Section */}
      <div>
        <h4 className="text-md font-medium text-gray-700 mb-3">
          Top Nationalities ({selectedNationalities.length} selected)
        </h4>
        <div className="max-h-64 overflow-y-auto space-y-2">
          {nationalities.map((nationality) => (
            <label key={nationality.name} className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedNationalities.includes(nationality.name)}
                onChange={() => onNationalityToggle(nationality.name)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700 flex-1">{nationality.name}</span>
              <span className="text-xs text-gray-500">({nationality.count})</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FilterSidebar;