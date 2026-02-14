function getButtonClasses(isSelected, isCorrectAnswer, submitted) {
  const base = 'button';
  if (submitted && isCorrectAnswer) return `${base} is-success is-outlined`;
  if (submitted && isSelected) return `${base} is-danger is-outlined`;
  if (isSelected) return `${base} is-link is-outlined`;
  return base;
}

export default function ChoiceButtonGroup({ options, selected, answer, submitted, onSelect }) {
  return (
    <div className="buttons control">
      {options.map(({ value, label: optionLabel }) => (
        <button
          key={value}
          className={getButtonClasses(value === selected, value === answer, submitted)}
          onClick={() => !submitted && onSelect(value)}
        >
          {optionLabel}
        </button>
      ))}
    </div>
  );
}
