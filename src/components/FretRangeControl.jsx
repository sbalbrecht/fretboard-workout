export default function FretRangeControl({ min, max, fretCount, onMinChange, onMaxChange }) {
  return (
    <label>
      Fret range:{" "}
      <input
        type="number"
        min={0}
        max={max}
        value={min}
        onChange={(e) => onMinChange(Number(e.target.value))}
        style={{ width: "50px" }}
      />{" "}
      to{" "}
      <input
        type="number"
        min={min}
        max={fretCount}
        value={max}
        onChange={(e) => onMaxChange(Number(e.target.value))}
        style={{ width: "50px" }}
      />
    </label>
  );
}
