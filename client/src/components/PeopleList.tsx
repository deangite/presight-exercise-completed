import React, { useState, useEffect } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Person, PaginatedResponse, Filters } from '../types';
import { api } from '../services/api';
import PersonCard from './PersonCard';
import FilterSidebar from './FilterSidebar';

const PeopleList: React.FC = () => {
  const [people, setPeople] = useState<Person[]>([]);
  const [filters, setFilters] = useState<Filters>({ hobbies: [], nationalities: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [selectedHobbies, setSelectedHobbies] = useState<string[]>([]);
  const [selectedNationalities, setSelectedNationalities] = useState<string[]>([]);
  const [hasNextPage, setHasNextPage] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const parentRef = React.useRef<HTMLDivElement>(null);

  // Load initial data and filters
  useEffect(() => {
    loadFilters();
    loadPeople(1, true);
  }, []);

  // Reload when filters or search change
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      loadPeople(1, true);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [search, selectedHobbies, selectedNationalities]);

  const loadFilters = async () => {
    try {
      const filtersData = await api.getFilters();
      setFilters(filtersData);
    } catch (err) {
      console.error('Failed to load filters:', err);
    }
  };

  const loadPeople = async (pageNum: number, reset: boolean = false) => {
    if (loading) return;
    
    setLoading(true);
    setError(null);

    try {
      const response: PaginatedResponse = await api.getPeople({
        page: pageNum,
        limit: 20,
        search: search.trim(),
        hobbies: selectedHobbies,
        nationalities: selectedNationalities,
      });

      if (reset) {
        setPeople(response.data);
        setPage(1);
      } else {
        setPeople(prev => [...prev, ...response.data]);
      }

      setTotal(response.total);
      setHasNextPage(pageNum < response.totalPages);
      
      if (!reset) {
        setPage(pageNum);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load people');
    } finally {
      setLoading(false);
    }
  };

  const loadNextPage = () => {
    if (hasNextPage && !loading) {
      loadPeople(page + 1);
    }
  };

  const virtualizer = useVirtualizer({
    count: hasNextPage ? people.length + 1 : people.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 120,
    overscan: 5,
  });

  const virtualItems = virtualizer.getVirtualItems();

  // Load more items when scrolling near the end
  useEffect(() => {
    const [lastItem] = [...virtualItems].reverse();
    
    if (!lastItem) return;
    
    if (lastItem.index >= people.length - 1 && hasNextPage && !loading) {
      loadNextPage();
    }
  }, [hasNextPage, loading, people.length, virtualItems]);

  const handleHobbyToggle = (hobby: string) => {
    setSelectedHobbies(prev => 
      prev.includes(hobby) 
        ? prev.filter(h => h !== hobby)
        : [...prev, hobby]
    );
  };

  const handleNationalityToggle = (nationality: string) => {
    setSelectedNationalities(prev => 
      prev.includes(nationality) 
        ? prev.filter(n => n !== nationality)
        : [...prev, nationality]
    );
  };

  const handleClearFilters = () => {
    setSelectedHobbies([]);
    setSelectedNationalities([]);
    setSearch('');
  };

  return (
    <div className="flex gap-6">
      <FilterSidebar
        hobbies={filters.hobbies}
        nationalities={filters.nationalities}
        selectedHobbies={selectedHobbies}
        selectedNationalities={selectedNationalities}
        onHobbyToggle={handleHobbyToggle}
        onNationalityToggle={handleNationalityToggle}
        onClearFilters={handleClearFilters}
      />

      <div className="flex-1">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">People Directory</h2>

          <div className="flex items-center gap-4 mb-4">
            <div className="flex-1 max-w-md">
              <input
                type="text"
                placeholder="Search by first name or last name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="text-sm text-gray-600">
              {total} people found
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <div
          ref={parentRef}
          className="h-[600px] overflow-auto bg-gray-50 rounded-lg p-4"
        >
          <div
            style={{
              height: `${virtualizer.getTotalSize()}px`,
              width: '100%',
              position: 'relative',
            }}
          >
            {virtualItems.map((virtualItem) => {
              const isLoaderRow = virtualItem.index > people.length - 1;
              const person = people[virtualItem.index];

              return (
                <div
                  key={virtualItem.index}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: `${virtualItem.size}px`,
                    transform: `translateY(${virtualItem.start}px)`,
                  }}
                >
                  {isLoaderRow ? (
                    hasNextPage ? (
                      <div className="flex items-center justify-center h-full">
                        <div className="text-gray-500">Loading more...</div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <div className="text-gray-500">No more results</div>
                      </div>
                    )
                  ) : person ? (
                    <div className="pb-4">
                      <PersonCard person={person} />
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>

        {loading && people.length === 0 && (
          <div className="flex items-center justify-center h-32">
            <div className="text-gray-500">Loading...</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PeopleList;