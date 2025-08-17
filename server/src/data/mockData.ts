import { faker } from '@faker-js/faker';
import { Person } from '../types';

const hobbiesList = [
  'Reading', 'Gaming', 'Cooking', 'Traveling', 'Photography', 'Music', 'Dancing', 
  'Hiking', 'Swimming', 'Cycling', 'Painting', 'Writing', 'Gardening', 'Fishing',
  'Yoga', 'Running', 'Soccer', 'Basketball', 'Tennis', 'Golf', 'Skiing', 'Surfing',
  'Rock Climbing', 'Martial Arts', 'Chess', 'Board Games', 'Movies', 'Theater',
  'Volunteering', 'Learning Languages'
];

const nationalities = [
  'American', 'British', 'Canadian', 'Australian', 'German', 'French', 'Italian',
  'Spanish', 'Japanese', 'Chinese', 'Indian', 'Brazilian', 'Mexican', 'Russian',
  'South African', 'Egyptian', 'Nigerian', 'Swedish', 'Norwegian', 'Dutch'
];

// Function to generate a more reliable avatar URL with smaller size
const generateAvatar = (firstName: string, lastName: string) => {
  // Using UI Avatars which is more reliable
  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`;
  const colors = ['3b82f6', '10b981', 'f59e0b', 'ef4444', '8b5cf6', 'ec4899'];
  const randomColor = colors[Math.floor(Math.random() * colors.length)];
  
  // Reduced size from 128 to 48 pixels to match the card design
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(initials)}&background=${randomColor}&color=fff&size=48&font-size=0.5`;
};

export function generateMockData(count: number = 1000): Person[] {
  const people: Person[] = [];
  
  for (let i = 0; i < count; i++) {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    const hobbyCount = faker.number.int({ min: 0, max: 10 });
    const personHobbies = faker.helpers.arrayElements(hobbiesList, hobbyCount);
    
    people.push({
      id: faker.string.uuid(),
      avatar: generateAvatar(firstName, lastName),
      first_name: firstName,
      last_name: lastName,
      age: faker.number.int({ min: 18, max: 80 }),
      nationality: faker.helpers.arrayElement(nationalities),
      hobbies: personHobbies
    });
  }
  
  return people;
}

export function getTopItems(people: Person[], field: 'hobbies' | 'nationality', limit: number = 20) {
  const counts: { [key: string]: number } = {};
  
  people.forEach(person => {
    if (field === 'hobbies') {
      person.hobbies.forEach(hobby => {
        counts[hobby] = (counts[hobby] || 0) + 1;
      });
    } else {
      counts[person[field]] = (counts[person[field]] || 0) + 1;
    }
  });
  
  return Object.entries(counts)
    .sort(([,a], [,b]) => b - a)
    .slice(0, limit)
    .map(([name, count]) => ({ name, count }));
}