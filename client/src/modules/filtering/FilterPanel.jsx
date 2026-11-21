// Filter panel (PRD FR-02, BR-21). Shows the four filters and reports changes to the page.
// It holds no state of its own: the filter choices come from the page address.
// The option names below are display labels only; matching is done by the server.
import { EMPTY_FILTERS, hasActiveFilters, toggleValue } from './filterParams.js';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import './FilterPanel.css';

const BEAN_TYPE_OPTIONS = ['Arabica', 'Robusta', 'Arabica–Robusta'];
const ROAST_LEVEL_OPTIONS = ['Light', 'Medium', 'Dark'];
const STRENGTH_OPTIONS = [
  { value: 'Mild', label: 'Mild (1–2)' },
  { value: 'Medium', label: 'Medium (3)' },
  { value: 'Strong', label: 'Strong (4–5)' },
];

function CheckboxGroup({ legend, name, options, selected, onToggle }) {
  return (
    <fieldset className="filter-panel__group">
      <legend>{legend}</legend>
      {options.map((option) => {
        const { value, label } = typeof option === 'string' ? { value: option, label: option } : option;
        return (
          <label key={value} className="filter-panel__option">
            <input
              type="checkbox"
              name={name}
              value={value}
              checked={selected.includes(value)}
              onChange={() => onToggle(name, value)}
            />
            {label}
          </label>
        );
      })}
    </fieldset>
  );
}

export default function FilterPanel({ filters, onChange }) {
  const handleToggle = (key, value) => onChange(toggleValue(filters, key, value));

  return (
    <section id="filters" className="filter-panel" aria-labelledby="filter-panel-heading">
      <h2 id="filter-panel-heading">
        <SlidersHorizontal className="icon" aria-hidden="true" />
        Filters
      </h2>

      <CheckboxGroup
        legend="Bean Type"
        name="beanType"
        options={BEAN_TYPE_OPTIONS}
        selected={filters.beanType}
        onToggle={handleToggle}
      />
      <CheckboxGroup
        legend="Roast Level"
        name="roastLevel"
        options={ROAST_LEVEL_OPTIONS}
        selected={filters.roastLevel}
        onToggle={handleToggle}
      />
      <CheckboxGroup
        legend="Strength"
        name="strength"
        options={STRENGTH_OPTIONS}
        selected={filters.strength}
        onToggle={handleToggle}
      />

      <label className="filter-panel__option filter-panel__toggle">
        <input
          type="checkbox"
          name="availableOnly"
          checked={filters.availableOnly}
          onChange={(event) => onChange({ ...filters, availableOnly: event.target.checked })}
        />
        Available only
      </label>

      <button
        type="button"
        className="button button--secondary"
        onClick={() => onChange(EMPTY_FILTERS)}
        disabled={!hasActiveFilters(filters)}
      >
        <RotateCcw className="icon" aria-hidden="true" />
        Clear filters
      </button>
    </section>
  );
}
