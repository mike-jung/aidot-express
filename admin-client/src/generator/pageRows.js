// 미리보기와 내보낸 Vue·React 앱은 같은 목록 응답 규칙을 쓴다.
export const PAGE_ROWS_CODE = `
// aidot-express의 페이지 정보는 data 배열 옆 header에 들어 있다.
function pageRows(data, header) {
  if (!Array.isArray(data) || header?.total == null || header?.perPage == null) return data;
  const total = Math.max(0, Number(header.total) || 0);
  const page = Math.max(1, Number(header.page) || 1);
  const perPage = Math.max(1, Number(header.perPage) || data.length || 1);
  const totalPages = Math.max(1, Number(header.totalPages) || Math.ceil(total / perPage));
  return { rows: data, total, page, perPage, totalPages };
}
`;
