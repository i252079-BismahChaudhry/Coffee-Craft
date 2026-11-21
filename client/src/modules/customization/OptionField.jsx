// One customization field (Bean Type, Roast Level, Grind or Amount).
//   - One supported option: shown as fixed, with no alternatives (BR-14(e)).
//   - Several: every option of the category is shown; options the Product does not list carry
//     "Not offered" and stay selectable (BR-14(i)); unavailable ones carry "Unavailable" (EC-06).
// Labels describe the catalogue data the server sent; validity comes from the quote.
// D4 design: each option is a pill with a decorative field icon (aria-hidden).
import { Bean, Coffee, Flame, Package } from 'lucide-react';

const FIELD_ICONS = { beanType: Bean, roastLevel: Flame, grind: Coffee, amount: Package };

function optionTag(productOption) {
  if (!productOption) return 'Not offered';
  if (!productOption.available) return 'Unavailable';
  return null;
}

export default function OptionField({ field, label, categoryOptions, productOptions, value, onChange, problem }) {
  const problemId = problem ? `${field}-problem` : undefined;
  const Icon = FIELD_ICONS[field] ?? Coffee;

  if (productOptions.length === 1) {
    const [only] = productOptions;
    return (
      <div className="option-field">
        <p className="option-field__legend">{label}</p>
        <p className="option-field__fixed">
          <Icon className="icon" aria-hidden="true" />
          <strong>{only.name}</strong> <span className="option-field__tag">Fixed</span>
          {!only.available && <span className="option-field__tag option-field__tag--warning">Unavailable</span>}
        </p>
        {problem && (
          <p id={problemId} className="option-field__problem">
            {problem.message}
          </p>
        )}
      </div>
    );
  }

  return (
    <fieldset className="option-field" aria-describedby={problemId}>
      <legend className="option-field__legend">{label}</legend>
      <div className="option-field__choices">
        {categoryOptions.map((name) => {
          const tag = optionTag(productOptions.find((option) => option.name === name));
          return (
            <label
              key={name}
              className={`option-field__choice${tag ? ' option-field__choice--flagged' : ''}`}
            >
              <input
                type="radio"
                name={field}
                value={name}
                checked={value === name}
                onChange={() => onChange(field, name)}
              />
              <Icon className="icon" aria-hidden="true" />
              <span>{name}</span>
              {tag && <span className="option-field__tag option-field__tag--warning">{tag}</span>}
            </label>
          );
        })}
      </div>
      {problem && (
        <p id={problemId} className="option-field__problem">
          {problem.message}
        </p>
      )}
    </fieldset>
  );
}
