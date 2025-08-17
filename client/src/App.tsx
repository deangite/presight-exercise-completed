import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import PeopleList from './components/PeopleList';
import StreamText from './components/StreamText';
import QueueProcessor from './components/QueueProcessor';

const App: React.FC = () => {
  return (
    <Router>
      <div className="min-h-screen bg-gray-100">
        <nav className="bg-white shadow-lg">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex justify-between h-16">
              <div className="flex">
                <div className="flex-shrink-0 flex items-center">
                  <h1 className="text-xl font-bold">Presight Exercise</h1>
                </div>
                <div className="ml-10 flex items-baseline gap-4">
                  <Link to="/" className="px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50">
                    People List
                  </Link>
                  <Link to="/stream" className="px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50">
                    Stream Text
                  </Link>
                  <Link to="/queue" className="px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50">
                    Queue Processor
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <Routes>
            <Route path="/" element={<PeopleList />} />
            <Route path="/stream" element={<StreamText />} />
            <Route path="/queue" element={<QueueProcessor />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default App;