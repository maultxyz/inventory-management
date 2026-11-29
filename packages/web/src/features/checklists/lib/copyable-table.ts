import type {
  ChecklistCopyFormat,
  CopyableTable,
} from "@/lib/interfaces/checklists";

function markdownTableCellOf(text: string) {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/\|/g, "\\|")
    .replace(/\s+/g, " ")
    .trim();
}

function markdownTableRowOf(cells: string[]) {
  return `| ${cells.map(markdownTableCellOf).join(" | ")} |`;
}

function escapedHtmlOf(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function htmlTableRowOf(
  table: CopyableTable,
  cells: string[],
  cellTag: "th" | "td",
) {
  const cellsHtml = cells.map((cell, columnIndex) => {
    const alignment = table.columns[columnIndex].alignsRight
      ? ' style="text-align: right"'
      : "";
    return `<${cellTag}${alignment}>${escapedHtmlOf(cell)}</${cellTag}>`;
  });
  return `<tr>${cellsHtml.join("")}</tr>`;
}

function withTitle(title: string | null, body: string) {
  return title === null ? body : `${title}\n\n${body}`;
}

export function listTextOf(table: CopyableTable) {
  return withTitle(
    table.title,
    table.listItems.map((listItem) => `- ${listItem}`).join("\n"),
  );
}

export function markdownTableOf(table: CopyableTable) {
  const alignmentRow = `| ${table.columns
    .map((column) => (column.alignsRight ? "--:" : "---"))
    .join(" | ")} |`;
  return withTitle(
    table.title === null ? null : `## ${table.title}`,
    [
      markdownTableRowOf(table.columns.map((column) => column.label)),
      alignmentRow,
      ...table.rows.map(markdownTableRowOf),
    ].join("\n"),
  );
}

export function htmlTableOf(table: CopyableTable) {
  const heading =
    table.title === null ? "" : `<h2>${escapedHtmlOf(table.title)}</h2>\n`;
  const headerRow = htmlTableRowOf(
    table,
    table.columns.map((column) => column.label),
    "th",
  );
  const bodyRows = table.rows.map((row) => htmlTableRowOf(table, row, "td"));
  return [
    `${heading}<table>`,
    `<thead>${headerRow}</thead>`,
    "<tbody>",
    ...bodyRows,
    "</tbody>",
    "</table>",
  ].join("\n");
}

export function copyTextOf(table: CopyableTable, format: ChecklistCopyFormat) {
  switch (format) {
    case "list":
      return listTextOf(table);
    case "markdownTable":
      return markdownTableOf(table);
    case "htmlTable":
      return htmlTableOf(table);
  }
}
