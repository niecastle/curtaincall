const FIELD: Record<string, string> = { title: '제목', content: '내용' };
const RULE: Record<string, string> = { NotEmpty: '을(를) 입력하세요', Size: '이(가) 너무 깁니다' };

function toMessage(status: number, data: Record<string, string>) {
  if (data.msg) return data.msg;

  if (status === 400) {
    const lines = Object.entries(data).map(
      ([field, rule]) => `${FIELD[field] ?? field}${RULE[rule] ?? ` (${rule})`}`,
    );
    if (lines.length) return lines.join('\n');
  }

  return `요청이 실패했습니다 (${status})`;
}

export async function request<T = { id: number }>(url: string, method: string, body?: unknown) {
  const response = await fetch(url, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(toMessage(response.status, data));
  }

  return data as T;
}