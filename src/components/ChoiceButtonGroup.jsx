export function getButtonClasses(isSelected, isCorrectAnswer, submitted) {
  const base = 'button';
  if (submitted && isCorrectAnswer) return `${base} is-success`;
  if (submitted && isSelected) return `${base} is-danger`;
  if (isSelected) return `${base} is-info`;
  return base;
}

export default function ChoiceButtonGroup({ options, selected, answer, submitted, onSelect }) {
  return (
    <div className="buttons">
      {options.map(({ value, label: optionLabel }) => (
        <button
          key={value}
          className={getButtonClasses(value === selected, value === answer, submitted)}
          onClick={() => !submitted && onSelect(value)}
          disabled={submitted}
        >
          {optionLabel}
        </button>
      ))}
    </div>
  );
}
