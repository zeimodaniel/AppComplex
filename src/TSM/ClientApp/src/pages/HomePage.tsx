import { FormEvent, useEffect, useMemo, useState } from 'react';
import { createUser, deleteUser, getUsers, updateUser, UserSummary } from '../services/usersApi';

interface UserFormState {
  username: string;
  password: string;
}

interface HomePageProps {
  onLogout: () => void;
}

const emptyForm: UserFormState = {
  username: '',
  password: '',
};

export function HomePage({ onLogout }: HomePageProps) {
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [form, setForm] = useState<UserFormState>(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const selectedUser = useMemo(
    () => users.find((user) => user.id === selectedUserId) ?? null,
    [selectedUserId, users],
  );

  useEffect(() => {
    void loadUsers();
  }, []);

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

        <nav className="side-menu">
          <a className="side-menu-item active" href="#users" aria-current="page">
            <span>Users</span>
          </a>
        </nav>
      </aside>

      <div className="app-shell">
        <header className="app-header">
          <div>
            <p className="eyebrow">TSM</p>
            <h1>Master user management</h1>
          </div>
          <button className="secondary-button" type="button" onClick={onLogout}>
            Logout
          </button>
        </header>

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

        <footer className="app-footer">
          <span>© TSM</span>
          <span>Master user management</span>
        </footer>
      </div>
    </div>
  );
}
