// AR: جدول بسيط قابل لإعادة الاستخدام: columns مصفوفة { key, label, render? } وrows بيانات. يتمرّر أفقياً على الشاشات الصغيرة.
// EN: A simple reusable table: columns is an array of { key, label, render? } and rows is the data. It scrolls sideways on small screens.
export default function Table({ columns, rows, rowKey }) {
  return (
    <div className="overflow-x-auto rounded-md border border-line bg-white">
      <table className="w-full min-w-[720px] text-start text-sm">
        <thead className="border-b border-line text-muted">
          <tr>{columns.map((c) => <th key={c.key} scope="col" className="px-4 py-3 text-start font-medium">{c.label}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row) => (
            <tr key={row[rowKey]}>
              {columns.map((c) => <td key={c.key} className="whitespace-nowrap px-4 py-3">{c.render ? c.render(row) : row[c.key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
