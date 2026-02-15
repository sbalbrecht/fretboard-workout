export default function FretRangeControl({ min, max, fretCount, onMinChange, onMaxChange }) {
  return <div className="field is-grouped">
    <label>Generate exercises between frets</label>
    <div className="control">
      <input
        className="input is-small"
        type="text"
        min={0}
        max={max}
        value={min}
        onChange={(e) => onMinChange(Number(e.target.value))}
        style={{ width: "50px" }}
      />
    </div>
    <label>and</label>
    <div className="control">
      <input
        className="input is-small"
        type="text"
        min={min}
        max={fretCount}
        value={max}
        onChange={(e) => onMaxChange(Number(e.target.value))}
        style={{ width: "50px" }}
      />
    </div>
  </div>;
}
