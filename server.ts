/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  app.use(express.json());

  // In-Memory Database Store mirroring library_management MySQL tables
  let db = {
    users: [
      { id: 1, name: 'System Administrator', email: 'admin@ambowoliso.edu.et', role: 'admin', phone: '+251911223344', department: 'ICT Directorate', student_id: null, status: 'active' },
      { id: 2, name: 'Abebe Kebede (Librarian)', email: 'librarian@ambowoliso.edu.et', role: 'librarian', phone: '+251922334455', department: 'University Library', student_id: null, status: 'active' },
      { id: 3, name: 'Chala Tadesse (Student)', email: 'student@ambowoliso.edu.et', role: 'student', phone: '+251933445566', department: 'Software Engineering', student_id: 'AUW/SWE/0123/14', status: 'active' },
      { id: 4, name: 'Dr. Alemayehu Bekele (Staff)', email: 'staff@ambowoliso.edu.et', role: 'staff', phone: '+251944556677', department: 'Computer Science Dept', student_id: null, status: 'active' }
    ],
    categories: [
      { id: 1, name: 'Computer Science & IT', description: 'Programming, databases, AI, and software engineering' },
      { id: 2, name: 'Engineering & Technology', description: 'Civil, Electrical, Mechanical, and Chemical Engineering' },
      { id: 3, name: 'Business & Economics', description: 'Accounting, Management, Economics, and Finance' },
      { id: 4, name: 'Mathematics & Statistics', description: 'Calculus, Linear Algebra, Probability, and Applied Statistics' },
      { id: 5, name: 'General Research & Reference', description: 'Dictionaries, encyclopedias, and research methodology guides' }
    ],
    books: [
      { id: 1, title: 'Database System Concepts', author: 'Abraham Silberschatz', isbn: '978-0073523323', category_id: 1, publisher: 'McGraw-Hill Education', publication_year: 2019, total_quantity: 10, available_quantity: 8, shelf_location: 'Shelf A1' },
      { id: 2, title: 'Introduction to Algorithms', author: 'Thomas H. Cormen', isbn: '978-0262033848', category_id: 1, publisher: 'MIT Press', publication_year: 2022, total_quantity: 6, available_quantity: 5, shelf_location: 'Shelf A2' },
      { id: 3, title: 'Software Engineering', author: 'Roger S. Pressman', isbn: '978-1259253771', category_id: 1, publisher: 'McGraw-Hill', publication_year: 2020, total_quantity: 8, available_quantity: 7, shelf_location: 'Shelf A3' },
      { id: 4, title: 'Engineering Mechanics: Statics', author: 'R.C. Hibbeler', isbn: '978-0133918922', category_id: 2, publisher: 'Pearson', publication_year: 2021, total_quantity: 5, available_quantity: 5, shelf_location: 'Shelf B1' },
      { id: 5, title: 'Principles of Economics', author: 'N. Gregory Mankiw', isbn: '978-1305585126', category_id: 3, publisher: 'Cengage Learning', publication_year: 2020, total_quantity: 12, available_quantity: 10, shelf_location: 'Shelf C1' },
      { id: 6, title: 'Applied Numerical Methods', author: 'Steven C. Chapra', isbn: '978-0073401103', category_id: 4, publisher: 'McGraw-Hill', publication_year: 2018, total_quantity: 4, available_quantity: 3, shelf_location: 'Shelf D1' }
    ],
    borrowers: [
      { id: 1, user_id: 3, full_name: 'Chala Tadesse', email: 'student@ambowoliso.edu.et', phone: '+251933445566', borrower_type: 'student', identification_number: 'AUW/SWE/0123/14' },
      { id: 2, user_id: 4, full_name: 'Dr. Alemayehu Bekele', email: 'staff@ambowoliso.edu.et', phone: '+251944556677', borrower_type: 'staff', identification_number: 'AUW/STF/0089' }
    ],
    borrowings: [
      { id: 1, borrower_id: 1, book_id: 1, borrow_date: '2026-12-10', due_date: '2026-12-25', return_date: null, status: 'borrowed', fine_amount: 0.00 },
      { id: 2, borrower_id: 2, book_id: 1, borrow_date: '2026-11-20', due_date: '2026-12-05', return_date: '2026-12-04', status: 'returned', fine_amount: 0.00 },
      { id: 3, borrower_id: 1, book_id: 1, borrow_date: '2026-10-01', due_date: '2026-10-15', return_date: '2026-10-14', status: 'returned', fine_amount: 0.00 },
      { id: 4, borrower_id: 2, book_id: 5, borrow_date: '2026-11-20', due_date: '2026-12-05', return_date: null, status: 'overdue', fine_amount: 50.00 },
      { id: 5, borrower_id: 1, book_id: 2, borrow_date: '2026-11-01', due_date: '2026-11-15', return_date: '2026-11-14', status: 'returned', fine_amount: 0.00 }
    ],
    reservations: [
      { id: 1, borrower_id: 1, book_id: 3, reservation_date: '2026-12-20', status: 'active' }
    ],
    notifications: [
      { id: 1, title: 'New Book Arrival', message: 'Database System Concepts is now available in the library catalog.', date: '2026-12-20', read: false },
      { id: 2, title: 'Library Announcement', message: 'Woliso Campus Library is now open 24/7 during final exam weeks.', date: '2026-12-18', read: false }
    ],
    activity_logs: [
      { id: 1, user_id: 1, action: 'System Initialization', details: 'Database tables and initial records loaded.', created_at: new Date().toISOString() },
      { id: 2, user_id: 2, action: 'Book Added', details: 'Added Database System Concepts.', created_at: new Date().toISOString() }
    ]
  };

  // Authentication Endpoint
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { email, password } = req.body;
    const user = db.users.find(u => u.email === email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    res.json({ success: true, user });
  });

  // Dashboard Statistics
  app.get('/api/stats', (req: Request, res: Response) => {
    const totalBooks = db.books.reduce((acc, b) => acc + b.total_quantity, 0);
    const availableBooks = db.books.reduce((acc, b) => acc + b.available_quantity, 0);
    const borrowedBooks = db.borrowings.filter(b => b.status === 'borrowed' || b.status === 'overdue').length;
    const studentsCount = db.users.filter(u => u.role === 'student').length;
    const staffCount = db.users.filter(u => u.role === 'staff').length;
    const overdueCount = db.borrowings.filter(b => {
      if (b.status === 'returned') return false;
      return new Date(b.due_date) < new Date();
    }).length;

    res.json({
      totalBooks,
      availableBooks,
      borrowedBooks,
      studentsCount,
      staffCount,
      overdueCount,
      totalCategories: db.categories.length,
      reservationsCount: db.reservations.filter(r => r.status === 'active').length,
      unreadNotifications: db.notifications.filter(n => !n.read).length
    });
  });

  // Notifications APIs
  app.get('/api/notifications', (req: Request, res: Response) => {
    res.json(db.notifications);
  });

  app.put('/api/notifications/:id/read', (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const notif = db.notifications.find(n => n.id === id);
    if (notif) {
      notif.read = true;
    }
    res.json({ success: true });
  });

  app.put('/api/notifications/read-all', (req: Request, res: Response) => {
    db.notifications.forEach(n => { n.read = true; });
    res.json({ success: true });
  });

  // Books APIs with Dynamic Borrow Count & Star Rating
  app.get('/api/books', (req: Request, res: Response) => {
    const borrowCountMap = db.borrowings.reduce((acc, t) => {
      acc[t.book_id] = (acc[t.book_id] || 0) + 1;
      return acc;
    }, {} as Record<number, number>);

    const booksWithCategory = db.books.map(b => {
      const cat = db.categories.find(c => c.id === b.category_id);
      const borrowCount = borrowCountMap[b.id] || 0;
      const rating = Number(Math.min(5.0, 4.0 + borrowCount * 0.3).toFixed(1));
      return {
        ...b,
        category_name: cat ? cat.name : 'Uncategorized',
        borrow_count: borrowCount,
        rating
      };
    });
    res.json(booksWithCategory);
  });

  app.post('/api/books', (req: Request, res: Response) => {
    const { title, author, isbn, category_id, publisher, publication_year, total_quantity, shelf_location } = req.body;
    const newBook = {
      id: db.books.length > 0 ? Math.max(...db.books.map(b => b.id)) + 1 : 1,
      title,
      author,
      isbn,
      category_id: Number(category_id),
      publisher,
      publication_year: Number(publication_year),
      total_quantity: Number(total_quantity),
      available_quantity: Number(total_quantity),
      shelf_location
    };
    db.books.push(newBook);

    db.notifications.unshift({
      id: db.notifications.length > 0 ? Math.max(...db.notifications.map(n => n.id)) + 1 : 1,
      title: 'New Book Arrival!',
      message: `"${title}" by ${author} has been added to the library (Shelf: ${shelf_location}).`,
      date: new Date().toISOString().split('T')[0],
      read: false
    });

    db.activity_logs.push({ id: db.activity_logs.length + 1, user_id: 2, action: 'Add Book', details: `Added book: ${title}`, created_at: new Date().toISOString() });
    res.status(201).json(newBook);
  });

  app.put('/api/books/:id', (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const index = db.books.findIndex(b => b.id === id);
    if (index === -1) return res.status(404).json({ error: 'Book not found' });

    const { title, author, isbn, category_id, publisher, publication_year, total_quantity, shelf_location } = req.body;
    const oldBook = db.books[index];
    const qtyDiff = Number(total_quantity) - oldBook.total_quantity;
    const newAvailable = Math.max(0, oldBook.available_quantity + qtyDiff);

    db.books[index] = {
      ...oldBook,
      title,
      author,
      isbn,
      category_id: Number(category_id),
      publisher,
      publication_year: Number(publication_year),
      total_quantity: Number(total_quantity),
      available_quantity: newAvailable,
      shelf_location
    };
    res.json(db.books[index]);
  });

  app.delete('/api/books/:id', (req: Request, res: Response) => {
    const id = Number(req.params.id);
    db.books = db.books.filter(b => b.id !== id);
    res.json({ success: true });
  });

  // Categories APIs
  app.get('/api/categories', (req: Request, res: Response) => {
    const cats = db.categories.map(c => {
      const count = db.books.filter(b => b.category_id === c.id).length;
      return { ...c, book_count: count };
    });
    res.json(cats);
  });

  app.post('/api/categories', (req: Request, res: Response) => {
    const { name, description } = req.body;
    const newCat = {
      id: db.categories.length > 0 ? Math.max(...db.categories.map(c => c.id)) + 1 : 1,
      name,
      description
    };
    db.categories.push(newCat);
    res.status(201).json(newCat);
  });

  app.delete('/api/categories/:id', (req: Request, res: Response) => {
    const id = Number(req.params.id);
    db.categories = db.categories.filter(c => c.id !== id);
    res.json({ success: true });
  });

  // Students & Staff APIs
  app.get('/api/students', (req: Request, res: Response) => {
    const students = db.users.filter(u => u.role === 'student');
    res.json(students);
  });

  app.post('/api/students', (req: Request, res: Response) => {
    const { name, email, phone, department, student_id } = req.body;
    const newUser = {
      id: db.users.length > 0 ? Math.max(...db.users.map(u => u.id)) + 1 : 1,
      name,
      email,
      password: '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
      role: 'student' as const,
      phone,
      department,
      student_id,
      status: 'active' as const
    };
    db.users.push(newUser);
    db.borrowers.push({
      id: db.borrowers.length > 0 ? Math.max(...db.borrowers.map(b => b.id)) + 1 : 1,
      user_id: newUser.id,
      full_name: name,
      email,
      phone,
      borrower_type: 'student',
      identification_number: student_id
    });
    res.status(201).json(newUser);
  });

  app.get('/api/staff', (req: Request, res: Response) => {
    const staff = db.users.filter(u => u.role === 'staff');
    res.json(staff);
  });

  // Borrowings APIs
  app.get('/api/borrowings', (req: Request, res: Response) => {
    const enriched = db.borrowings.map(t => {
      const borrower = db.borrowers.find(b => b.id === t.borrower_id);
      const book = db.books.find(bk => bk.id === t.book_id);
      let status = t.status;
      if (status === 'borrowed' && new Date(t.due_date) < new Date()) {
        status = 'overdue';
      }
      return {
        ...t,
        status,
        borrower_name: borrower ? borrower.full_name : 'Unknown',
        borrower_id_no: borrower ? borrower.identification_number : '',
        book_title: book ? book.title : 'Unknown Book',
        isbn: book ? book.isbn : ''
      };
    });
    res.json(enriched);
  });

  app.post('/api/borrowings', (req: Request, res: Response) => {
    const { borrower_id, book_id, due_date } = req.body;
    const book = db.books.find(b => b.id === Number(book_id));
    if (!book || book.available_quantity <= 0) {
      return res.status(400).json({ error: 'Book is not available for borrowing.' });
    }

    book.available_quantity -= 1;

    const newBorrowing = {
      id: db.borrowings.length > 0 ? Math.max(...db.borrowings.map(b => b.id)) + 1 : 1,
      borrower_id: Number(borrower_id),
      book_id: Number(book_id),
      borrow_date: new Date().toISOString().split('T')[0],
      due_date,
      return_date: null,
      status: 'borrowed' as const,
      fine_amount: 0.00
    };
    db.borrowings.push(newBorrowing);
    db.activity_logs.push({ id: db.activity_logs.length + 1, user_id: 2, action: 'Book Borrowed', details: `Book ID ${book_id} borrowed by borrower ID ${borrower_id}`, created_at: new Date().toISOString() });
    res.status(201).json(newBorrowing);
  });

  app.put('/api/borrowings/:id/return', (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const transaction = db.borrowings.find(t => t.id === id);
    if (!transaction) return res.status(404).json({ error: 'Borrowing record not found' });
    if (transaction.status === 'returned') {
      return res.status(400).json({ error: 'This book has already been returned.' });
    }

    transaction.status = 'returned';
    transaction.return_date = new Date().toISOString().split('T')[0];

    const book = db.books.find(b => b.id === transaction.book_id);
    if (book) {
      book.available_quantity = Math.min(book.total_quantity, book.available_quantity + 1);
    }

    if (new Date(transaction.return_date) > new Date(transaction.due_date)) {
      const diffTime = Math.abs(new Date(transaction.return_date).getTime() - new Date(transaction.due_date).getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      transaction.fine_amount = diffDays * 5.00;
    }

    db.activity_logs.push({ id: db.activity_logs.length + 1, user_id: 2, action: 'Book Returned', details: `Transaction ID ${id} returned successfully.`, created_at: new Date().toISOString() });
    res.json(transaction);
  });

  // Reservations APIs
  app.get('/api/reservations', (req: Request, res: Response) => {
    const enriched = db.reservations.map(r => {
      const borrower = db.borrowers.find(b => b.id === r.borrower_id);
      const book = db.books.find(b => b.id === r.book_id);
      return {
        ...r,
        borrower_name: borrower ? borrower.full_name : 'Unknown',
        book_title: book ? book.title : 'Unknown Book'
      };
    });
    res.json(enriched);
  });

  app.post('/api/reservations', (req: Request, res: Response) => {
    const { borrower_id, book_id } = req.body;
    const newRes = {
      id: db.reservations.length > 0 ? Math.max(...db.reservations.map(r => r.id)) + 1 : 1,
      borrower_id: Number(borrower_id),
      book_id: Number(book_id),
      reservation_date: new Date().toISOString().split('T')[0],
      status: 'active' as const
    };
    db.reservations.push(newRes);
    res.status(201).json(newRes);
  });

  app.get('/api/borrowers', (req: Request, res: Response) => {
    res.json(db.borrowers);
  });

  app.get('/api/activity-logs', (req: Request, res: Response) => {
    res.json(db.activity_logs.slice(-20).reverse());
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Ambo University Woliso Campus Library System running on http://localhost:${port}`);
  });
}

startServer();
