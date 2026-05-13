export interface UserSummary {
  id: number;
  username: string;
}

export interface SaveUserRequest {
  username: string;
  password?: string;
}

const usersEndpoint = '/api/users';

async function parseError(response: Response): Promise<Error> {
  const errorBody = (await response.json().catch(() => null)) as { message?: string } | null;
  return new Error(errorBody?.message ?? 'User request failed.');
}

export async function getUsers(): Promise<UserSummary[]> {
  const response = await fetch(usersEndpoint);

  if (!response.ok) {
    throw await parseError(response);
  }

  return (await response.json()) as UserSummary[];
}

export async function createUser(request: Required<SaveUserRequest>): Promise<UserSummary> {
  const response = await fetch(usersEndpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  return (await response.json()) as UserSummary;
}

export async function updateUser(id: number, request: SaveUserRequest): Promise<UserSummary> {
  const response = await fetch(`${usersEndpoint}/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  return (await response.json()) as UserSummary;
}

export async function deleteUser(id: number): Promise<void> {
  const response = await fetch(`${usersEndpoint}/${id}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw await parseError(response);
  }
}
