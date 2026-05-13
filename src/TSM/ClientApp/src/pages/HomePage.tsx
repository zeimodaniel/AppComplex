import { FormEvent, KeyboardEvent, useEffect, useMemo, useState } from 'react';
import { createUser, deleteUser, getUsers, updateUser, UserSummary } from '../services/usersApi';
import {
  createWorkorderDraft,
  deleteWorkorderDraft,
  getNewWorkorderDrafts,
  getWorkorderDraft,
  SaveWorkorderDraftRequest,
  updateWorkorderDraft,
  WorkorderDraftFilters,
  WorkorderDraftSummary,
} from '../services/workorderDraftsApi';

interface UserFormState {
  username: string;
  password: string;
}

interface WorkorderDraftFormState {
  workorderId: string;
  description: string;
  material: string;
  recipe: string;
  manufacturingDate: string;
  expireDate: string;
  status: string;
}

interface HomePageProps {
  onLogout: () => void;
}

type ActivePage = 'users' | 'new-workorders' | 'active-workorders' | 'closed-workorders' | 'workorder-draft-paper';

const emptyForm: UserFormState = {
  username: '',
  password: '',
};

const emptyWorkorderFilters: Required<WorkorderDraftFilters> = {
  workorderId: '',
  description: '',
  material: '',
  recipe: '',
  manufacturingDate: '',
  expireDate: '',
};

const emptyWorkorderDraftForm: WorkorderDraftFormState = {
  workorderId: '',
  description: '',
  material: '',
  recipe: '',
  manufacturingDate: '',
  expireDate: '',
  status: '0',
};

const workorderPageTitles: Record<Exclude<ActivePage, 'users'>, string> = {
  'new-workorders': 'New Workorders',
  'active-workorders': 'Active Workorders',
  'closed-workorders': 'Closed Workorders',
  'workorder-draft-paper': 'WorkorderDraft Paper',
};

export function HomePage({ onLogout }: HomePageProps) {
  const [activePage, setActivePage] = useState<ActivePage>('users');
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [form, setForm] = useState<UserFormState>(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [newWorkorders, setNewWorkorders] = useState<WorkorderDraftSummary[]>([]);
  const [workorderFilters, setWorkorderFilters] = useState(emptyWorkorderFilters);
  const [workorderError, setWorkorderError] = useState<string | null>(null);
  const [isLoadingWorkorders, setIsLoadingWorkorders] = useState(false);
  const [selectedWorkorderId, setSelectedWorkorderId] = useState<string | null>(null);
  const [workorderDraftForm, setWorkorderDraftForm] = useState<WorkorderDraftFormState>(emptyWorkorderDraftForm);
  const [paperError, setPaperError] = useState<string | null>(null);
  const [paperSuccess, setPaperSuccess] = useState<string | null>(null);
  const [isLoadingPaper, setIsLoadingPaper] = useState(false);
  const [isSavingPaper, setIsSavingPaper] = useState(false);

  const selectedUser = useMemo(
    () => users.find((user) => user.id === selectedUserId) ?? null,
    [selectedUserId, users],
  );

  useEffect(() => {
    void loadUsers();
  }, []);

  useEffect(() => {
    if (activePage === 'new-workorders') {
      void loadNewWorkorders(workorderFilters);
    }
  }, [activePage]);

  async function loadUsers() {
    setIsLoading(true);
    setError(null);

    try {
      setUsers(await getUsers());
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Could not load users.');
    } finally {
      setIsLoading(false);
    }
  }

  async function loadNewWorkorders(filters: WorkorderDraftFilters = workorderFilters) {
    setIsLoadingWorkorders(true);
    setWorkorderError(null);

    try {
      setNewWorkorders(await getNewWorkorderDrafts(filters));
    } catch (loadError) {
      setWorkorderError(loadError instanceof Error ? loadError.message : 'Could not load new workorders.');
    } finally {
      setIsLoadingWorkorders(false);
    }
  }

  async function loadWorkorderPaper(workorderId: string) {
    setIsLoadingPaper(true);
    setPaperError(null);
    setPaperSuccess(null);

    try {
      setWorkorderDraftForm(toWorkorderDraftForm(await getWorkorderDraft(workorderId)));
    } catch (loadError) {
      setPaperError(loadError instanceof Error ? loadError.message : 'Could not load workorder draft.');
    } finally {
      setIsLoadingPaper(false);
    }
  }

  function selectPage(page: ActivePage) {
    setActivePage(page);
  }

  function openNewWorkorderPaper() {
    setSelectedWorkorderId(null);
    setWorkorderDraftForm(emptyWorkorderDraftForm);
    setPaperError(null);
    setPaperSuccess(null);
    setActivePage('workorder-draft-paper');
  }

  function openExistingWorkorderPaper(workorder: WorkorderDraftSummary) {
    setSelectedWorkorderId(workorder.workorderId);
    setWorkorderDraftForm(toWorkorderDraftForm(workorder));
    setPaperError(null);
    setPaperSuccess(null);
    setActivePage('workorder-draft-paper');
    void loadWorkorderPaper(workorder.workorderId);
  }

  function editUser(user: UserSummary) {
    setSelectedUserId(user.id);
    setForm({ username: user.username, password: '' });
    setError(null);
    setSuccess(null);
  }

  function resetForm() {
    setSelectedUserId(null);
    setForm(emptyForm);
    setError(null);
    setSuccess(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setError(null);
    setSuccess(null);

    try {
      if (selectedUserId === null) {
        await createUser({ username: form.username, password: form.password });
      } else {
        await updateUser(selectedUserId, {
          username: form.username,
          password: form.password.trim().length > 0 ? form.password : undefined,
        });
      }

      const message = selectedUserId === null ? 'User created.' : 'User updated.';
      resetForm();
      setSuccess(message);
      await loadUsers();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save user.');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(user: UserSummary) {
    if (!window.confirm(`Delete user "${user.username}"?`)) {
      return;
    }

    setError(null);
    setSuccess(null);

    try {
      await deleteUser(user.id);
      if (selectedUserId === user.id) {
        resetForm();
      }
      setSuccess('User deleted.');
      await loadUsers();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Could not delete user.');
    }
  }

  function handleWorkorderFilterChange(field: keyof WorkorderDraftFilters, value: string) {
    setWorkorderFilters((current) => ({ ...current, [field]: value }));
  }

  function handleWorkorderDraftChange(field: keyof WorkorderDraftFormState, value: string) {
    setWorkorderDraftForm((current) => ({ ...current, [field]: value }));
  }

  async function handleWorkorderFiltersSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await loadNewWorkorders(workorderFilters);
  }

  async function resetWorkorderFilters() {
    setWorkorderFilters(emptyWorkorderFilters);
    await loadNewWorkorders(emptyWorkorderFilters);
  }

  async function handleWorkorderDraftSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSavingPaper(true);
    setPaperError(null);
    setPaperSuccess(null);

    try {
      const request = toSaveWorkorderDraftRequest(workorderDraftForm);
      const savedWorkorder = selectedWorkorderId
        ? await updateWorkorderDraft(selectedWorkorderId, request)
        : await createWorkorderDraft(request);

      setSelectedWorkorderId(savedWorkorder.workorderId);
      setWorkorderDraftForm(toWorkorderDraftForm(savedWorkorder));
      setPaperSuccess(selectedWorkorderId ? 'WorkorderDraft updated.' : 'WorkorderDraft created.');
      await loadNewWorkorders();
    } catch (saveError) {
      setPaperError(saveError instanceof Error ? saveError.message : 'Could not save WorkorderDraft.');
    } finally {
      setIsSavingPaper(false);
    }
  }

  async function handleWorkorderDraftDelete() {
    if (!selectedWorkorderId || !window.confirm(`Delete WorkorderDraft "${selectedWorkorderId}"?`)) {
      return;
    }

    setIsSavingPaper(true);
    setPaperError(null);
    setPaperSuccess(null);

    try {
      await deleteWorkorderDraft(selectedWorkorderId);
      setSelectedWorkorderId(null);
      setWorkorderDraftForm(emptyWorkorderDraftForm);
      setActivePage('new-workorders');
      await loadNewWorkorders();
    } catch (deleteError) {
      setPaperError(deleteError instanceof Error ? deleteError.message : 'Could not delete WorkorderDraft.');
    } finally {
      setIsSavingPaper(false);
    }
  }

  function handleWorkorderRowKeyDown(event: KeyboardEvent<HTMLTableRowElement>, workorder: WorkorderDraftSummary) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openExistingWorkorderPaper(workorder);
    }
  }

  function renderNavLink(page: ActivePage, label: string, className = 'side-menu-item') {
    return (
      <a
        className={`${className}${activePage === page ? ' active' : ''}`}
        href={`#${page}`}
        aria-current={activePage === page ? 'page' : undefined}
        onClick={(event) => {
          event.preventDefault();
          selectPage(page);
        }}
      >
        <span>{label}</span>
      </a>
    );
  }

  return (
    <div className="app-layout">
      <aside className="app-sidebar" aria-label="Main menu">
        <div className="brand-block">
          <span className="brand-mark">T</span>
          <div>
            <strong>TSM</strong>
            <span>Master portal</span>
          </div>
        </div>

        <nav className="side-menu" aria-label="Primary navigation">
          {renderNavLink('users', 'Users')}

          <section className="side-menu-group" aria-labelledby="workorders-menu-heading">
            <span className="side-menu-item" id="workorders-menu-heading">
              Workorders
            </span>
            <div className="side-submenu" aria-label="Workorders sections">
              {renderNavLink('new-workorders', 'New Workorders', 'side-submenu-item')}
              {renderNavLink('active-workorders', 'Active Workorders', 'side-submenu-item')}
              {renderNavLink('closed-workorders', 'Closed Workorders', 'side-submenu-item')}
            </div>
          </section>
        </nav>
      </aside>

      <div className="app-shell">
        <header className="app-header">
          <div>
            <p className="eyebrow">TSM</p>
            <h1>{activePage === 'users' ? 'Master user management' : workorderPageTitles[activePage]}</h1>
          </div>
          <button className="secondary-button" type="button" onClick={onLogout}>
            Logout
          </button>
        </header>

        {activePage === 'users' ? renderUsersPage() : renderWorkordersPage(activePage)}

        <footer className="app-footer">
          <span>© TSM</span>
          <span>{activePage === 'users' ? 'Master user management' : 'Workorders'}</span>
        </footer>
      </div>
    </div>
  );

  function renderUsersPage() {
    return (
      <main className="master-page" id="users">
        <section className="page-header">
          <div>
            <h2>Users</h2>
            <p className="description">Create, update, and delete application users.</p>
          </div>
          <button className="secondary-button" type="button" onClick={() => void loadUsers()} disabled={isLoading}>
            Refresh
          </button>
        </section>

        <section className="master-grid">
          <form className="panel user-form" onSubmit={handleSubmit}>
            <div className="panel-heading">
              <h2>{selectedUser ? `Edit ${selectedUser.username}` : 'Create user'}</h2>
              {selectedUser ? (
                <button className="link-button" type="button" onClick={resetForm}>
                  Cancel edit
                </button>
              ) : null}
            </div>

            <label>
              Username
              <input
                value={form.username}
                onChange={(event) => setForm((current) => ({ ...current, username: event.target.value }))}
                placeholder="username"
                required
              />
            </label>

            <label>
              Password
              <input
                autoComplete="new-password"
                type="password"
                value={form.password}
                onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                placeholder={selectedUser ? 'Leave blank to keep current password' : 'password'}
                required={selectedUserId === null}
                minLength={selectedUserId === null || form.password.length > 0 ? 6 : undefined}
              />
            </label>

            {error ? <p className="error-message">{error}</p> : null}
            {success ? <p className="success-message">{success}</p> : null}

            <button type="submit" disabled={isSaving}>
              {isSaving ? 'Saving...' : selectedUser ? 'Update user' : 'Create user'}
            </button>
          </form>

          <section className="panel user-list" aria-live="polite">
            <div className="panel-heading">
              <h2>Users</h2>
              <span>{users.length} total</span>
            </div>

            {isLoading ? <p className="muted">Loading users...</p> : null}

            {!isLoading && users.length === 0 ? <p className="muted">No users found.</p> : null}

            <div className="user-list-items">
              {users.map((user) => (
                <article className="user-row" key={user.id}>
                  <div>
                    <strong>{user.username}</strong>
                    <span>ID #{user.id}</span>
                  </div>
                  <div className="row-actions">
                    <button className="secondary-button" type="button" onClick={() => editUser(user)}>
                      Edit
                    </button>
                    <button className="danger-button" type="button" onClick={() => void handleDelete(user)}>
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </section>
      </main>
    );
  }

  function renderWorkordersPage(page: Exclude<ActivePage, 'users'>) {
    if (page === 'workorder-draft-paper') {
      return renderWorkorderDraftPaper();
    }

    if (page !== 'new-workorders') {
      return (
        <main className="master-page" id={page}>
          <section className="page-header">
            <div>
              <h2>{workorderPageTitles[page]}</h2>
              <p className="description">This workorders view is ready for future data configuration.</p>
            </div>
          </section>
        </main>
      );
    }

    return (
      <main className="master-page" id="new-workorders">
        <section className="page-header">
          <div>
            <h2>New Workorders</h2>
            <p className="description">Review WorkorderDraft records from the database with status 0.</p>
          </div>
          <div className="page-actions">
            <button className="secondary-button" type="button" onClick={openNewWorkorderPaper}>
              Create WorkorderDraft
            </button>
            <button
              className="secondary-button"
              type="button"
              onClick={() => void loadNewWorkorders()}
              disabled={isLoadingWorkorders}
            >
              Refresh
            </button>
          </div>
        </section>

        <section className="panel workorders-panel" aria-live="polite">
          <form className="workorder-filters" onSubmit={(event) => void handleWorkorderFiltersSubmit(event)}>
            <label>
              Workorder ID
              <input
                value={workorderFilters.workorderId}
                onChange={(event) => handleWorkorderFilterChange('workorderId', event.target.value)}
                placeholder="Filter by ID"
              />
            </label>
            <label>
              Description
              <input
                value={workorderFilters.description}
                onChange={(event) => handleWorkorderFilterChange('description', event.target.value)}
                placeholder="Filter by description"
              />
            </label>
            <label>
              Material
              <input
                value={workorderFilters.material}
                onChange={(event) => handleWorkorderFilterChange('material', event.target.value)}
                placeholder="Filter by material"
              />
            </label>
            <label>
              Recipe
              <input
                value={workorderFilters.recipe}
                onChange={(event) => handleWorkorderFilterChange('recipe', event.target.value)}
                placeholder="Filter by recipe"
              />
            </label>
            <label>
              Manufacturing Date
              <input
                type="date"
                value={workorderFilters.manufacturingDate}
                onChange={(event) => handleWorkorderFilterChange('manufacturingDate', event.target.value)}
              />
            </label>
            <label>
              Expire Date
              <input
                type="date"
                value={workorderFilters.expireDate}
                onChange={(event) => handleWorkorderFilterChange('expireDate', event.target.value)}
              />
            </label>
            <div className="filter-actions">
              <button type="submit" disabled={isLoadingWorkorders}>
                Apply filters
              </button>
              <button
                className="secondary-button"
                type="button"
                onClick={() => void resetWorkorderFilters()}
                disabled={isLoadingWorkorders}
              >
                Reset
              </button>
            </div>
          </form>

          {workorderError ? <p className="error-message">{workorderError}</p> : null}
          {isLoadingWorkorders ? <p className="muted">Loading new workorders...</p> : null}

          <div className="table-scroll">
            <table className="data-grid">
              <thead>
                <tr>
                  <th>Workorder ID</th>
                  <th>Description</th>
                  <th>Material</th>
                  <th>Recipe</th>
                  <th>Manufacturing Date</th>
                  <th>Expire Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {!isLoadingWorkorders && newWorkorders.length === 0 ? (
                  <tr>
                    <td colSpan={7}>No new workorders found.</td>
                  </tr>
                ) : null}
                {newWorkorders.map((workorder) => (
                  <tr
                    className="clickable-row"
                    key={workorder.workorderId}
                    tabIndex={0}
                    onClick={() => openExistingWorkorderPaper(workorder)}
                    onKeyDown={(event) => handleWorkorderRowKeyDown(event, workorder)}
                    aria-label={`Open WorkorderDraft ${workorder.workorderId}`}
                  >
                    <td>{workorder.workorderId}</td>
                    <td>{workorder.description}</td>
                    <td>{workorder.material}</td>
                    <td>{workorder.recipe}</td>
                    <td>{formatDate(workorder.manufacturingDate)}</td>
                    <td>{formatDate(workorder.expireDate)}</td>
                    <td>{workorder.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    );
  }

  function renderWorkorderDraftPaper() {
    const isExistingWorkorder = selectedWorkorderId !== null;

    return (
      <main className="master-page" id="workorder-draft-paper">
        <section className="page-header">
          <div>
            <h2>{isExistingWorkorder ? `Paper ${selectedWorkorderId}` : 'New WorkorderDraft Paper'}</h2>
            <p className="description">Create, update, or delete a WorkorderDraft record.</p>
          </div>
          <button className="secondary-button" type="button" onClick={() => setActivePage('new-workorders')}>
            Back to New Workorders
          </button>
        </section>

        <form className="panel paper-form" onSubmit={(event) => void handleWorkorderDraftSubmit(event)}>
          <div className="panel-heading">
            <h2>WorkorderDraft Paper</h2>
            {isLoadingPaper ? <span>Loading...</span> : null}
          </div>

          <label>
            Workorder ID
            <input
              value={workorderDraftForm.workorderId}
              onChange={(event) => handleWorkorderDraftChange('workorderId', event.target.value)}
              placeholder="Workorder ID"
              required
              disabled={isExistingWorkorder || isLoadingPaper || isSavingPaper}
            />
          </label>

          <label>
            Description
            <input
              value={workorderDraftForm.description}
              onChange={(event) => handleWorkorderDraftChange('description', event.target.value)}
              placeholder="Description"
              required
              disabled={isLoadingPaper || isSavingPaper}
            />
          </label>

          <label>
            Material
            <input
              value={workorderDraftForm.material}
              onChange={(event) => handleWorkorderDraftChange('material', event.target.value)}
              placeholder="Material"
              required
              disabled={isLoadingPaper || isSavingPaper}
            />
          </label>

          <label>
            Recipe
            <input
              value={workorderDraftForm.recipe}
              onChange={(event) => handleWorkorderDraftChange('recipe', event.target.value)}
              placeholder="Recipe"
              required
              disabled={isLoadingPaper || isSavingPaper}
            />
          </label>

          <label>
            Manufacturing Date
            <input
              type="date"
              value={workorderDraftForm.manufacturingDate}
              onChange={(event) => handleWorkorderDraftChange('manufacturingDate', event.target.value)}
              required
              disabled={isLoadingPaper || isSavingPaper}
            />
          </label>

          <label>
            Expire Date
            <input
              type="date"
              value={workorderDraftForm.expireDate}
              onChange={(event) => handleWorkorderDraftChange('expireDate', event.target.value)}
              required
              disabled={isLoadingPaper || isSavingPaper}
            />
          </label>

          <label>
            Status
            <input
              type="number"
              value={workorderDraftForm.status}
              onChange={(event) => handleWorkorderDraftChange('status', event.target.value)}
              required
              disabled={isLoadingPaper || isSavingPaper}
            />
          </label>

          {paperError ? <p className="error-message">{paperError}</p> : null}
          {paperSuccess ? <p className="success-message">{paperSuccess}</p> : null}

          <div className="paper-actions">
            <button type="submit" disabled={isLoadingPaper || isSavingPaper}>
              {isSavingPaper ? 'Saving...' : isExistingWorkorder ? 'Update WorkorderDraft' : 'Create WorkorderDraft'}
            </button>
            {isExistingWorkorder ? (
              <button
                className="danger-button"
                type="button"
                onClick={() => void handleWorkorderDraftDelete()}
                disabled={isLoadingPaper || isSavingPaper}
              >
                Delete WorkorderDraft
              </button>
            ) : null}
          </div>
        </form>
      </main>
    );
  }
}

function toWorkorderDraftForm(workorderDraft: WorkorderDraftSummary): WorkorderDraftFormState {
  return {
    workorderId: workorderDraft.workorderId,
    description: workorderDraft.description,
    material: workorderDraft.material,
    recipe: workorderDraft.recipe,
    manufacturingDate: toDateInputValue(workorderDraft.manufacturingDate),
    expireDate: toDateInputValue(workorderDraft.expireDate),
    status: String(workorderDraft.status),
  };
}

function toSaveWorkorderDraftRequest(form: WorkorderDraftFormState): SaveWorkorderDraftRequest {
  return {
    workorderId: form.workorderId,
    description: form.description,
    material: form.material,
    recipe: form.recipe,
    manufacturingDate: form.manufacturingDate,
    expireDate: form.expireDate,
    status: Number(form.status),
  };
}

function toDateInputValue(value: string) {
  if (!value) {
    return '';
  }

  return new Date(value).toISOString().slice(0, 10);
}

function formatDate(value: string) {
  if (!value) {
    return '';
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
  }).format(new Date(value));
}
