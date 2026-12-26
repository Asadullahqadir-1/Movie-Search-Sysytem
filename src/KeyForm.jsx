/** OMDb is free, but wants to know who asks. The key stays in this browser. */
export default function KeyForm({ problem, onSave }) {
  return (
    <form
      className="key-form"
      onSubmit={(event) => {
        event.preventDefault();
        const key = new FormData(event.target).get('key').trim();
        if (key) onSave(key);
      }}
    >
      <h2>
        {problem
          ? 'OMDb does not accept this key'
          : 'One step before you start'}
      </h2>
      <p>
        {problem
          ? 'Check it for typing mistakes. A new key works only after you press the link in the email from OMDb.'
          : 'The films come from OMDb, which needs a free key. You get one by email in a minute.'}{' '}
        <a
          href="https://www.omdbapi.com/apikey.aspx"
          target="_blank"
          rel="noreferrer"
        >
          Get a free key
        </a>
      </p>
      <label htmlFor="key">Your OMDb key</label>
      <div className="row">
        <input id="key" name="key" autoComplete="off" spellCheck="false" />
        <button className="main-button">Save key</button>
      </div>
    </form>
  );
}
