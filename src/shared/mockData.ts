export type MockTableColumn = {
  key: string;
  label: string;
};

export type MockTableRow = {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
};

const names = ["Alex Kim", "Mina Park", "Chris Lee", "Dana Choi", "Jordan Han"];
const roles = ["Admin", "Designer", "Engineer", "Manager", "Support"];
const statuses = ["Active", "Pending", "Invited", "Suspended", "Active"];

export function createMockTableData(rowCount: number, columnCount: number) {
  const columns: MockTableColumn[] = [
    { key: "name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "role", label: "Role" },
    { key: "status", label: "Status" },
  ].slice(0, Math.max(1, Math.min(columnCount, 4)));

  const rows: MockTableRow[] = Array.from(
    { length: Math.max(1, rowCount) },
    (_, index) => {
      const name = names[index % names.length];
      const emailName = name.toLowerCase().replace(/\s+/g, ".");

      return {
        id: index + 1,
        name,
        email: `${emailName}@example.com`,
        role: roles[index % roles.length],
        status: statuses[index % statuses.length],
      };
    },
  );

  return { columns, rows };
}

export function createMockTabs(tabCount: number) {
  return Array.from({ length: Math.max(1, tabCount) }, (_, index) => ({
    id: index + 1,
    label: `Tab ${index + 1}`,
    content: `Content for Tab ${index + 1}`,
  }));
}

export function createMockAccordionItems(itemCount: number) {
  return Array.from({ length: Math.max(1, itemCount) }, (_, index) => ({
    id: index + 1,
    title: `Section ${index + 1}`,
    content: `Mock content for section ${index + 1}.`,
  }));
}

export function createMockTimelineItems(itemCount: number) {
  return Array.from({ length: Math.max(1, itemCount) }, (_, index) => ({
    id: index + 1,
    title: `Step ${index + 1}`,
    description: `Timeline event ${index + 1}`,
  }));
}
