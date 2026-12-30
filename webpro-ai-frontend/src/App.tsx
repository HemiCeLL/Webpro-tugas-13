import { FormEvent, memo, useCallback, useEffect, useMemo, useState } from 'react';
import { login, register, getTasks, createTask, parseTask, Priority, Task } from './api';
import { filterTasks, formatTaskDate, validateTaskTitle } from './utils/taskHelpers';

const SEARCH_DEBOUNCE_MS = 300;

export default function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));

  const handleLogin = useCallback((nextToken: string) => {
    localStorage.setItem('token', nextToken);
    setToken(nextToken);
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('token');
    setToken(null);
  }, []);

  return (
    <main>
      <h1>Task Manager</h1>
      {token ? (
        <Tasks token={token} onLogout={handleLogout} />
      ) : (
        <Login onLogin={handleLogin} />
      )}
    </main>
  );
}

function Login({ onLogin }: { onLogin: (token: string) => void }) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('demo@example.com');
  const [password, setPassword] = useState('demo1234');
  const [error, setError] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      const { accessToken } = isRegister
        ? await register(email, password)
        : await login(email, password);
      onLogin(accessToken);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <form onSubmit={submit} className="card">
      <h2>{isRegister ? 'Register' : 'Login'}</h2>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
        required
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
        required
      />
      <button type="submit">{isRegister ? 'Daftar' : 'Masuk'}</button>
      <button
        type="button"
        className="link"
        onClick={() => {
          setError('');
          setIsRegister((prev) => !prev);
        }}
      >
        {isRegister ? 'Sudah punya akun? Login' : 'Belum punya akun? Register'}
      </button>
      {error && <p className="error">{error}</p>}
    </form>
  );
}

const TaskItem = memo(function TaskItem({ task }: { task: Task }) {
  const formattedDate = useMemo(() => formatTaskDate(task.createdAt), [task.createdAt]);

  return (
    <li className="card">
      <div className="task-header">
        <strong>{task.title}</strong>
        <span className={`badge ${task.priority}`}>{task.priority}</span>
      </div>
      {task.description && <p>{task.description}</p>}
      {task.createdAt && <small className="meta">{formattedDate}</small>}
    </li>
  );
});

function Tasks({ token, onLogout }: { token: string; onLogout: () => void }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [aiDraft, setAiDraft] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [aiHint, setAiHint] = useState('');
  const [error, setError] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'all'>('all');

  useEffect(() => {
    getTasks(token)
      .then(setTasks)
      .catch((e: Error) => setError(e.message));
  }, [token]);

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timerId);
  }, [searchInput]);

  const titleValidation = useMemo(() => validateTaskTitle(title), [title]);

  const filteredTasks = useMemo(
    () => filterTasks(tasks, debouncedSearch, priorityFilter),
    [tasks, debouncedSearch, priorityFilter]
  );

  const submit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      setError('');

      if (!titleValidation.valid) {
        setError(titleValidation.error ?? 'Judul task tidak valid.');
        return;
      }

      try {
        const task = await createTask(token, {
          title: title.trim(),
          description: description.trim() || undefined,
          priority,
          dueDate: dueDate || undefined,
        });
        setTasks((prev) => [...prev, task]);
        setAiDraft('');
        setTitle('');
        setDescription('');
        setDueDate('');
        setPriority('medium');
        setAiHint('');
      } catch (err) {
        setError((err as Error).message);
      }
    },
    [token, title, description, dueDate, priority, titleValidation]
  );

  const askAi = useCallback(async () => {
    const sourceText = (aiDraft.trim() || [title, description].filter(Boolean).join(' - ')).trim();
    if (sourceText.length < 3) {
      setError('Masukkan minimal 3 karakter untuk dianalisis AI.');
      return;
    }

    setError('');
    setAiHint('');
    setLoadingAi(true);
    try {
      const parsed = await parseTask(token, sourceText);
      setTitle(parsed.title);
      setDescription(parsed.description ?? '');
      setPriority(parsed.priority);
      setDueDate(parsed.dueDate ? parsed.dueDate.slice(0, 10) : '');
      setAiHint('Draf dari AI sudah diisi ke form. Periksa kembali lalu klik Simpan.');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoadingAi(false);
    }
  }, [token, aiDraft, title, description]);

  return (
    <>
      <button className="link" onClick={onLogout}>Logout</button>
      <form onSubmit={submit} className="card">
        <h2>Tambah Task</h2>
        <textarea
          value={aiDraft}
          onChange={(e) => setAiDraft(e.target.value)}
          placeholder="Tulis kalimat bebas untuk AI, mis. 'Besok kumpulkan laporan WebPro prioritas tinggi'"
        />
        <div className="row">
          <button
            type="button"
            onClick={askAi}
            disabled={loadingAi || (aiDraft.trim().length < 3 && title.trim().length < 3)}
          >
            {loadingAi ? 'Memproses...' : 'Isi Draf dengan AI'}
          </button>
        </div>
        {aiHint && <p className="hint">{aiHint}</p>}
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Judul (min. 3 karakter)" />
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Deskripsi" />
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          aria-label="Tanggal jatuh tempo"
        />
        <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <div className="row">
          <button type="submit">Simpan</button>
        </div>
        {error && <p className="error">{error}</p>}
      </form>

      <section className="card filter-bar">
        <div className="row">
          <input
            type="search"
            className="search-input"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Cari task berdasarkan judul atau deskripsi..."
            aria-label="Cari task"
          />
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as Priority | 'all')}
            aria-label="Filter prioritas"
          >
            <option value="all">Semua</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
      </section>

      <ul className="list">
        {filteredTasks.map((task) => (
          <TaskItem key={task.id} task={task} />
        ))}
        {tasks.length > 0 && filteredTasks.length === 0 && (
          <li className="card hint">Tidak ada task yang sesuai dengan filter.</li>
        )}
      </ul>
    </>
  );
}
