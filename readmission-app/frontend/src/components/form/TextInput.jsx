// Free-text input; `suggestions` adds a dropdown list of common values
export default function TextInput({ value, onChange, placeholder, suggestions, listId }) {
  return (
    <>
      <input value={value} placeholder={placeholder} list={suggestions ? listId : undefined}
             onChange={(e) => onChange(e.target.value)} autoComplete="off" />
      {suggestions && (
        <datalist id={listId}>
          {suggestions.map((s) => <option key={s.code} value={s.code}>{s.label}</option>)}
        </datalist>
      )}
    </>
  );
}