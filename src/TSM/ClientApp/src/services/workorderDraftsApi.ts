export interface WorkorderDraftSummary {
  workorderId: string;
  description: string;
  material: string;
  recipe: string;
  manufacturingDate: string;
  expireDate: string;
  status: number;
}

export interface WorkorderDraftFilters {
  workorderId?: string;
  description?: string;
  material?: string;
  recipe?: string;
  manufacturingDate?: string;
  expireDate?: string;
}

export interface SaveWorkorderDraftRequest {
  workorderId: string;
  description: string;
  material: string;
  recipe: string;
  manufacturingDate: string;
  expireDate: string;
  status: number;
}

const workorderDraftsEndpoint = '/api/workorderdrafts';
const newWorkordersEndpoint = `${workorderDraftsEndpoint}/new`;

async function parseError(response: Response): Promise<Error> {
  const errorBody = (await response.json().catch(() => null)) as { message?: string } | null;
  return new Error(errorBody?.message ?? 'Workorder drafts request failed.');
}

export async function getNewWorkorderDrafts(filters: WorkorderDraftFilters = {}): Promise<WorkorderDraftSummary[]> {
  const query = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value?.trim()) {
      query.set(key, value.trim());
    }
  });

  const queryString = query.toString();
  const response = await fetch(`${newWorkordersEndpoint}${queryString ? `?${queryString}` : ''}`);

  if (!response.ok) {
    throw await parseError(response);
  }

  return (await response.json()) as WorkorderDraftSummary[];
}

export async function getWorkorderDraft(workorderId: string): Promise<WorkorderDraftSummary> {
  const response = await fetch(`${workorderDraftsEndpoint}/${encodeURIComponent(workorderId)}`);

  if (!response.ok) {
    throw await parseError(response);
  }

  return (await response.json()) as WorkorderDraftSummary;
}

export async function createWorkorderDraft(request: SaveWorkorderDraftRequest): Promise<WorkorderDraftSummary> {
  const response = await fetch(workorderDraftsEndpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  return (await response.json()) as WorkorderDraftSummary;
}

export async function updateWorkorderDraft(
  workorderId: string,
  request: SaveWorkorderDraftRequest,
): Promise<WorkorderDraftSummary> {
  const response = await fetch(`${workorderDraftsEndpoint}/${encodeURIComponent(workorderId)}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  return (await response.json()) as WorkorderDraftSummary;
}

export async function deleteWorkorderDraft(workorderId: string): Promise<void> {
  const response = await fetch(`${workorderDraftsEndpoint}/${encodeURIComponent(workorderId)}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw await parseError(response);
  }
}
