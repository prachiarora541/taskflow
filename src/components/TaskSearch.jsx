import { Search } from "lucide-react";

export function TaskSearch({ query, setQuery, onSubmit, label }) {
  return (
    <form className="global-search" onSubmit={onSubmit}>
      <Search size={16} />
      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search tasks..."
        aria-label={label}
      />
    </form>
  );
}
