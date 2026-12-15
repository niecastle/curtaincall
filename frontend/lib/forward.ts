import { API_BASE } from './api';

export async function forward(path: string, method: string, body?: unknown) {
  let response: Response;

  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: 'no-store',
    });
  } catch {
    return Response.json(
      { msg: `백엔드(${API_BASE})에 연결할 수 없습니다. 스프링이 실행 중인지 확인하세요.` },
      { status: 502 },
    );
  }

  const text = await response.text();
  let data: unknown = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { msg: text.slice(0, 200) };
  }

  if (response.status === 204) {
    return new Response(null, { status: 204 });
  }

  return Response.json(data, { status: response.status });
}