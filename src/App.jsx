import KeyForm from './KeyForm.jsx';
import { useSaved } from './useSaved.js';

export default function App() {
  const [savedKey, setSavedKey] = useSaved('omdb-key', '');
  const key = savedKey || import.meta.env.VITE_OMDB_KEY || '';

  return (
    <>
      <header className="top">
        <h1>Movie Search</h1>
      </header>
      <main>{!key && <KeyForm onSave={setSavedKey} />}</main>
    </>
  );
}
