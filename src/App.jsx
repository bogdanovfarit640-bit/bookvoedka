import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  // --- Состояния приложения ---
  const [currentPage, setCurrentPage] = useState('login');
  const [users, setUsers] = useState([]);
  const [books, setBooks] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  // Состояния для форм
  const [loginData, setLoginData] = useState({ login: '', password: '' });
  const [regData, setRegData] = useState({ fio: '', phone: '', email: '', login: '', password: '' });
  const [newBook, setNewBook] = useState({ author: '', title: '', type: 'share' });
  const [rejectReason, setRejectReason] = useState('');
  const [selectedBookId, setSelectedBookId] = useState(null);

  // --- Загрузка и сохранение данных в localStorage ---
  useEffect(() => {
    const savedUsers = localStorage.getItem('bookvoedka_users');
    const savedBooks = localStorage.getItem('bookvoedka_books');
    if (savedUsers) setUsers(JSON.parse(savedUsers));
    if (savedBooks) setBooks(JSON.parse(savedBooks));
  }, []);

  useEffect(() => {
    localStorage.setItem('bookvoedka_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('bookvoedka_books', JSON.stringify(books));
  }, [books]);

  // --- Регистрация ---
  const handleRegister = (e) => {
    e.preventDefault();
    if (regData.password.length < 6) { alert('Пароль должен быть минимум 6 символов'); return; }
    if (!/^[а-яА-Я\s]+$/.test(regData.fio)) { alert('ФИО должно содержать только русские буквы'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(regData.email)) { alert('Введите корректный email'); return; }
    if (users.find(u => u.login === regData.login)) { alert('Логин уже занят'); return; }
    if (regData.login === 'admin') { alert('Логин admin зарезервирован'); return; }

    const newUser = { ...regData, id: Date.now(), role: 'user' };
    setUsers([...users, newUser]);
    alert('Регистрация успешна! Теперь войдите.');
    setCurrentPage('login');
  };

  // --- Авторизация ---
  const handleLogin = (e) => {
    e.preventDefault();
    if (loginData.login === 'admin' && loginData.password === 'bookworm') {
      setCurrentUser({ login: 'admin', role: 'admin', id: 0 });
      setCurrentPage('admin');
      return;
    }
    const user = users.find(u => u.login === loginData.login && u.password === loginData.password);
    if (user) {
      setCurrentUser(user);
      setCurrentPage('profile');
    } else {
      alert('Неверный логин или пароль');
    }
  };

  // --- Создание карточки книги ---
  const handleAddBook = (e) => {
    e.preventDefault();
    if (!newBook.author.trim() || !newBook.title.trim()) {
      alert('Заполните все поля');
      return;
    }
    const book = {
      id: Date.now(),
      userId: currentUser.id,
      author: newBook.author,
      title: newBook.title,
      type: newBook.type,
      status: 'pending',
      rejectReason: '',
      createdAt: new Date().toLocaleString()
    };
    setBooks([...books, book]);
    alert('Карточка отправлена на проверку администратору');
    setNewBook({ author: '', title: '', type: 'share' });
    setCurrentPage('profile');
  };

  // --- Удаление карточки пользователем ---
  const deleteBook = (bookId) => {
    if (window.confirm('Переместить карточку в архив?')) {
      setBooks(books.map(book =>
        book.id === bookId ? { ...book, status: 'archived' } : book
      ));
    }
  };

  // --- Действия администратора ---
  const approveBook = (bookId) => {
    setBooks(books.map(book =>
      book.id === bookId ? { ...book, status: 'approved' } : book
    ));
    setSelectedBookId(null);
    setRejectReason('');
  };

  const rejectBook = (bookId) => {
    if (!rejectReason.trim()) {
      alert('Укажите причину отклонения');
      return;
    }
    setBooks(books.map(book =>
      book.id === bookId ? { ...book, status: 'rejected', rejectReason } : book
    ));
    setSelectedBookId(null);
    setRejectReason('');
  };

  // --- Выход из системы ---
  const logout = () => {
    setCurrentUser(null);
    setCurrentPage('login');
  };

  // --- Фильтры для книг ---
  const userActiveBooks = books.filter(b => b.userId === currentUser?.id && (b.status === 'pending' || b.status === 'approved'));
  const userArchivedBooks = books.filter(b => b.userId === currentUser?.id && (b.status === 'rejected' || b.status === 'archived'));
  const pendingBooks = books.filter(b => b.status === 'pending');

  // --- Отрисовка страниц ---
  
  // Страница входа
  if (currentPage === 'login') {
    return (
      <div className="container">
        <h1>📚 Буквоежка - Вход</h1>
        <form onSubmit={handleLogin}>
          <input
            type="text"
            placeholder="Логин"
            value={loginData.login}
            onChange={(e) => setLoginData({ ...loginData, login: e.target.value })}
            required
          />
          <input
            type="password"
            placeholder="Пароль"
            value={loginData.password}
            onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
            required
          />
          <button type="submit">Войти</button>
        </form>
        <p>Нет аккаунта? <button onClick={() => setCurrentPage('register')}>Регистрация</button></p>
        <p className="hint">admin / bookworm - для входа админа</p>
      </div>
    );
  }

  // Страница регистрации
  if (currentPage === 'register') {
    return (
      <div className="container">
        <h1>📚 Буквоежка - Регистрация</h1>
        <form onSubmit={handleRegister}>
          <input
            type="text"
            placeholder="ФИО (только русские буквы)"
            value={regData.fio}
            onChange={(e) => /^[а-яА-Я\s]*$/.test(e.target.value) && setRegData({ ...regData, fio: e.target.value })}
            required
          />
          <input
            type="tel"
            placeholder="Телефон"
            value={regData.phone}
            onChange={(e) => setRegData({ ...regData, phone: e.target.value })}
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={regData.email}
            onChange={(e) => setRegData({ ...regData, email: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="Логин (уникальный)"
            value={regData.login}
            onChange={(e) => setRegData({ ...regData, login: e.target.value })}
            required
          />
          <input
            type="password"
            placeholder="Пароль (мин. 6 символов)"
            value={regData.password}
            onChange={(e) => setRegData({ ...regData, password: e.target.value })}
            required
          />
          <button type="submit">Зарегистрироваться</button>
        </form>
        <p>Уже есть аккаунт? <button onClick={() => setCurrentPage('login')}>Войти</button></p>
      </div>
    );
  }

  // Личный кабинет пользователя
  if (currentPage === 'profile') {
    return (
      <div className="container">
        <div className="header">
          <h1>👤 Личный кабинет</h1>
          <button onClick={logout} className="logout-btn">Выйти</button>
        </div>
        
        <p>Добро пожаловать, <strong>{currentUser?.fio || currentUser?.login}</strong>!</p>
        
        <div className="section">
          <div className="section-header">
            <h3>📖 Мои карточки</h3>
            <button onClick={() => setCurrentPage('new-book')} className="add-btn">
              ➕ Создать карточку
            </button>
          </div>
          
          {userActiveBooks.length === 0 ? (
            <p className="empty">У вас пока нет активных карточек</p>
          ) : (
            <div className="books-grid">
              {userActiveBooks.map(book => (
                <div key={book.id} className="book-card">
                  <div className="book-status status-{book.status}">
                    {book.status === 'pending' ? '⏳ На проверке' : '✅ Опубликовано'}
                  </div>
                  <h4>{book.title}</h4>
                  <p>Автор: {book.author}</p>
                  <p className="book-type">
                    {book.type === 'share' ? '📤 Готов поделиться' : '📥 Хочу получить'}
                  </p>
                  <p className="book-date">{book.createdAt}</p>
                  <button onClick={() => deleteBook(book.id)} className="delete-btn">
                    🗑️ В архив
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="section">
          <h3>📦 Архивные карточки</h3>
          {userArchivedBooks.length === 0 ? (
            <p className="empty">В архиве нет карточек</p>
          ) : (
            <div className="books-grid">
              {userArchivedBooks.map(book => (
                <div key={book.id} className="book-card archived">
                  <div className="book-status status-rejected">
                    {book.status === 'rejected' ? '❌ Отклонено' : '📦 В архиве'}
                  </div>
                  <h4>{book.title}</h4>
                  <p>Автор: {book.author}</p>
                  {book.rejectReason && (
                    <p className="reject-reason">Причина: {book.rejectReason}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Создание новой карточки
  if (currentPage === 'new-book') {
    return (
      <div className="container">
        <div className="header">
          <h1>📖 Создание карточки книги</h1>
          <button onClick={() => setCurrentPage('profile')} className="back-btn">← Назад</button>
        </div>
        
        <form onSubmit={handleAddBook}>
          <input
            type="text"
            placeholder="Автор книги"
            value={newBook.author}
            onChange={(e) => setNewBook({ ...newBook, author: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="Название книги"
            value={newBook.title}
            onChange={(e) => setNewBook({ ...newBook, title: e.target.value })}
            required
          />
          
          <div className="radio-group">
            <label>
              <input
                type="radio"
                name="bookType"
                value="share"
                checked={newBook.type === 'share'}
                onChange={(e) => setNewBook({ ...newBook, type: e.target.value })}
              />
              📤 Готов поделиться
            </label>
            <label>
              <input
                type="radio"
                name="bookType"
                value="want"
                checked={newBook.type === 'want'}
                onChange={(e) => setNewBook({ ...newBook, type: e.target.value })}
              />
              📥 Хочу в свою библиотеку
            </label>
          </div>
          
          <button type="submit">Отправить на проверку</button>
        </form>
      </div>
    );
  }

  // Панель администратора
  if (currentPage === 'admin') {
    return (
      <div className="container admin-panel">
        <div className="header">
          <h1>👑 Панель администратора</h1>
          <button onClick={logout} className="logout-btn">Выйти</button>
        </div>
        
        <h3>📬 Карточки на проверке ({pendingBooks.length})</h3>
        
        {pendingBooks.length === 0 ? (
          <p className="empty">Нет карточек на проверке</p>
        ) : (
          <div className="books-grid">
            {pendingBooks.map(book => {
              const user = users.find(u => u.id === book.userId);
              return (
                <div key={book.id} className="book-card pending">
                  <h4>{book.title}</h4>
                  <p>Автор: {book.author}</p>
                  <p>От пользователя: {user?.fio || user?.login}</p>
                  <p className="book-type">
                    {book.type === 'share' ? '📤 Готов поделиться' : '📥 Хочу получить'}
                  </p>
                  <p className="book-date">{book.createdAt}</p>
                  
                  {selectedBookId === book.id ? (
                    <div className="admin-actions">
                      <textarea
                        placeholder="Причина отклонения"
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                      />
                      <div className="button-group">
                        <button onClick={() => approveBook(book.id)} className="approve-btn">
                          ✅ Подтвердить
                        </button>
                        <button onClick={() => rejectBook(book.id)} className="reject-btn">
                          ❌ Отклонить
                        </button>
                        <button onClick={() => setSelectedBookId(null)} className="cancel-btn">
                          Отмена
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button onClick={() => setSelectedBookId(book.id)} className="review-btn">
                      Рассмотреть
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
        
        <h3>✅ Опубликованные карточки</h3>
        {books.filter(b => b.status === 'approved').length === 0 ? (
          <p className="empty">Нет опубликованных карточек</p>
        ) : (
          <div className="books-grid">
            {books.filter(b => b.status === 'approved').map(book => {
              const user = users.find(u => u.id === book.userId);
              return (
                <div key={book.id} className="book-card">
                  <h4>{book.title}</h4>
                  <p>Автор: {book.author}</p>
                  <p>Пользователь: {user?.fio || user?.login}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }
}

export default App;