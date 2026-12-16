// Shows ?error= (failed request) and ?warning= (budget alert) messages.
export default function ErrorNotice({ error, warning }) {
  return (
    <>
      {error && <div className="notice error" role="alert">{error}</div>}
      {warning?.split(" | ").map((w) => <div key={w} className="notice warn" role="status">{w}</div>)}
    </>
  );
}
