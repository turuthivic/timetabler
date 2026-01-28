import { useState, useEffect } from 'react';

function App() {
  const [message, setMessage] = useState<string>('');

  useEffect(() => {
    // Test IPC communication
    if (window.electronAPI) {
      window.electronAPI.hello().then((msg) => {
        setMessage(msg);
      });
    } else {
      setMessage('Running in browser mode (no Electron API)');
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-8">
      <div className="bg-white rounded-lg shadow-xl p-8 max-w-2xl w-full">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">
          Timetabler
        </h1>
        <p className="text-xl text-gray-600 mb-6">
          Kenyan High School Timetabling Software
        </p>

        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
          <p className="text-sm text-blue-700 font-semibold">
            Iteration 0: Project Setup Complete! ✓
          </p>
        </div>

        {message && (
          <div className="bg-green-50 border border-green-200 rounded p-4 mb-6">
            <p className="text-sm text-green-800">
              <strong>Electron IPC Test:</strong> {message}
            </p>
          </div>
        )}

        <div className="space-y-3 text-gray-700">
          <h2 className="text-lg font-semibold">Setup Status:</h2>
          <ul className="space-y-2">
            <li className="flex items-center">
              <span className="text-green-500 mr-2">✓</span>
              Bun Runtime Installed
            </li>
            <li className="flex items-center">
              <span className="text-green-500 mr-2">✓</span>
              TypeScript Configured (Strict Mode)
            </li>
            <li className="flex items-center">
              <span className="text-green-500 mr-2">✓</span>
              React 18 + Tailwind CSS
            </li>
            <li className="flex items-center">
              <span className="text-green-500 mr-2">✓</span>
              Electron Desktop App
            </li>
            <li className="flex items-center">
              <span className="text-green-500 mr-2">✓</span>
              Vitest Testing Framework
            </li>
            <li className="flex items-center">
              <span className="text-green-500 mr-2">✓</span>
              ESLint + Prettier
            </li>
          </ul>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-200">
          <p className="text-sm text-gray-500 text-center">
            Next: Iteration 1 - Database Schema & Data Models
          </p>
        </div>
      </div>
    </div>
  );
}

export default App;
