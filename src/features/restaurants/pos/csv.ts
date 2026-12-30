/** A cell that starts with one of these would run as a formula in Excel. */
const FORMULA = /^[=+\-@\t\r]/;

const cell = (value: string) => {
	const safe =
		FORMULA.test(value) && Number.isNaN(Number(value)) ? `'${value}` : value;
	return `"${safe.replaceAll('"', '""')}"`;
};

export const toCsv = (rows: string[][]) =>
	rows.map((row) => row.map(cell).join(",")).join("\r\n");

export function downloadCsv(name: string, rows: string[][]) {
	// The mark at the start makes Excel read Chinese and other letters correctly.
	const url = URL.createObjectURL(
		new Blob([`\uFEFF${toCsv(rows)}`], { type: "text/csv;charset=utf-8" }),
	);
	const link = document.createElement("a");
	link.href = url;
	link.download = `${name}.csv`;
	link.click();
	URL.revokeObjectURL(url);
}
