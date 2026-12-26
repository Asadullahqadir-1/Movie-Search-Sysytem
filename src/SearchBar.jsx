export default function SearchBar({ query, onChange }) {
  return (
    <form
      className="row"
      role="search"
      onSubmit={(event) => event.preventDefault()}
    >
      <input
        type="search"
        aria-label="Title of a film or series"
        placeholder="Title of a film or series"
        value={query.title}
        onChange={(event) => onChange({ title: event.target.value })}
      />
      <select
        aria-label="Kind"
        value={query.type}
        onChange={(event) => onChange({ type: event.target.value })}
      >
        <option value="">Films and series</option>
        <option value="movie">Only films</option>
        <option value="series">Only series</option>
      </select>
      <input
        className="year-box"
        aria-label="Year"
        placeholder="Year"
        inputMode="numeric"
        maxLength={4}
        value={query.year}
        onChange={(event) =>
          onChange({ year: event.target.value.replace(/\D/g, '') })
        }
      />
    </form>
  );
}
