type PageResult<Row> = {
  data: Row[] | null;
  error: unknown | null;
};

export async function loadLandmarkPages<Row>(
  fetchPage: (offset: number, limit: number) => Promise<PageResult<Row>>,
  pageSize: number,
): Promise<Row[]> {
  const rows: Row[] = [];
  let offset = 0;

  while (true) {
    const { data, error } = await fetchPage(offset, pageSize);
    if (error) throw error;

    const page = data ?? [];
    rows.push(...page);
    if (page.length < pageSize) return rows;
    offset += pageSize;
  }
}
