/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  LayoutDashboard,
  Layers,
  Users,
  UserCheck,
  BookmarkPlus,
  RotateCcw,
  AlertTriangle,
  FileText,
  Settings,
  LogOut,
  Search,
  Plus,
  Trash2,
  Edit,
  CheckCircle,
  Printer,
  Shield,
  User,
  Bell,
  Code,
  Download,
  Menu,
  X,
  BookMarked,
  Barcode,
  Calendar,
  BarChart3,
  Star,
  Lock,
  Mail
} from 'lucide-react';

interface UserType {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'librarian' | 'student' | 'staff';
  phone?: string;
  department?: string;
  student_id?: string;
}

interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  category_id: number;
  category_name?: string;
  publisher: string;
  publication_year: number;
  total_quantity: number;
  available_quantity: number;
  shelf_location: string;
  borrow_count?: number;
  rating?: number;
}

interface Category {
  id: number;
  name: string;
  description: string;
  book_count?: number;
}

interface Borrowing {
  id: number;
  borrower_id: number;
  book_id: number;
  borrow_date: string;
  due_date: string;
  return_date: string | null;
  status: 'borrowed' | 'returned' | 'overdue';
  fine_amount: number;
  borrower_name: string;
  borrower_id_no: string;
  book_title: string;
  isbn: string;
}

interface Reservation {
  id: number;
  borrower_id: number;
  book_id: number;
  reservation_date: string;
  status: string;
  borrower_name: string;
  book_title: string;
}

interface NotificationItem {
  id: number;
  title: string;
  message: string;
  date: string;
  read: boolean;
}

interface Stats {
  totalBooks: number;
  availableBooks: number;
  borrowedBooks: number;
  studentsCount: number;
  staffCount: number;
  overdueCount: number;
  totalCategories: number;
  reservationsCount: number;
  unreadNotifications: number;
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);

  // Login form state
  const [loginEmail, setLoginEmail] = useState('admin@ambowoliso.edu.et');
  const [loginPassword, setLoginPassword] = useState('password123');
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [showNotificationDropdown, setShowNotificationDropdown] = useState<boolean>(false);

  // Data states
  const [stats, setStats] = useState<Stats>({
    totalBooks: 0,
    availableBooks: 0,
    borrowedBooks: 0,
    studentsCount: 0,
    staffCount: 0,
    overdueCount: 0,
    totalCategories: 0,
    reservationsCount: 0,
    unreadNotifications: 0
  });
  const [books, setBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [students, setStudents] = useState<UserType[]>([]);
  const [staff, setStaff] = useState<UserType[]>([]);
  const [borrowings, setBorrowings] = useState<Borrowing[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [borrowers, setBorrowers] = useState<any[]>([]);
  const [activityLogs, setActivityLogs] = useState<any[]>([]);

  // Search & Barcode scanner states
  const [searchTerm, setSearchTerm] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('');

  // Modals & forms
  const [showAddBookModal, setShowAddBookModal] = useState(false);
  const [showBorrowModal, setShowBorrowModal] = useState(false);
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);

  // Form inputs
  const [newBook, setNewBook] = useState({
    title: '',
    author: '',
    isbn: '',
    category_id: 1,
    publisher: '',
    publication_year: 2023,
    total_quantity: 5,
    shelf_location: 'Shelf A1'
  });

  const [newBorrow, setNewBorrow] = useState({
    borrower_id: '',
    book_id: '',
    due_date: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]
  });

  const [newStudent, setNewStudent] = useState({
    name: '',
    email: '',
    phone: '',
    department: 'Software Engineering',
    student_id: ''
  });

  const [newCategory, setNewCategory] = useState({
    name: '',
    description: ''
  });

  // Fetch all data
  const fetchData = async () => {
    try {
      const [statsRes, booksRes, catRes, studRes, staffRes, borrowRes, resRes, notifRes, borrowersRes, logsRes] = await Promise.all([
        fetch('/api/stats').then(r => r.json()),
        fetch('/api/books').then(r => r.json()),
        fetch('/api/categories').then(r => r.json()),
        fetch('/api/students').then(r => r.json()),
        fetch('/api/staff').then(r => r.json()),
        fetch('/api/borrowings').then(r => r.json()),
        fetch('/api/reservations').then(r => r.json()),
        fetch('/api/notifications').then(r => r.json()),
        fetch('/api/borrowers').then(r => r.json()),
        fetch('/api/activity-logs').then(r => r.json())
      ]);

      setStats(statsRes);
      setBooks(booksRes);
      setCategories(catRes);
      setStudents(studRes);
      setStaff(staffRes);
      setBorrowings(borrowRes);
      setReservations(resRes);
      setNotifications(notifRes);
      setBorrowers(borrowersRes);
      setActivityLogs(logsRes);
    } catch (err) {
      console.error('Failed to fetch data', err);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchData();
    }
  }, [isAuthenticated]);

  // Handle Login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCurrentUser(data.user);
        setIsAuthenticated(true);
        setActiveTab('dashboard');
      } else {
        setLoginError(data.error || 'Invalid credentials');
      }
    } catch (err) {
      setLoginError('Server connection error during login.');
    }
  };

  // Handle Logout
  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
  };

  // Handle Book Creation
  const handleCreateBook = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newBook)
      });
      if (res.ok) {
        setShowAddBookModal(false);
        setNewBook({ title: '', author: '', isbn: '', category_id: 1, publisher: '', publication_year: 2023, total_quantity: 5, shelf_location: 'Shelf A1' });
        fetchData();
        alert('Book added successfully! Students have been notified of the new book arrival.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Delete Book
  const handleDeleteBook = async (id: number) => {
    if (confirm('Are you sure you want to delete this book?')) {
      await fetch(`/api/books/${id}`, { method: 'DELETE' });
      fetchData();
    }
  };

  // Handle Borrow Book
  const handleCreateBorrow = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/borrowings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newBorrow)
      });
      const data = await res.json();
      if (res.ok) {
        setShowBorrowModal(false);
        fetchData();
      } else {
        alert(data.error || 'Failed to borrow book');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Return Book
  const handleReturnBook = async (id: number) => {
    try {
      const res = await fetch(`/api/borrowings/${id}/return`, { method: 'PUT' });
      const data = await res.json();
      if (res.ok) {
        alert(`Book returned successfully! ${data.fine_amount > 0 ? `Late Fine Applied: ${data.fine_amount} ETB` : 'No fine.'}`);
        fetchData();
      } else {
        alert(data.error || 'Failed to return book');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Reserve Book (Hold Request)
  const handleReserveBook = async (bookId: number) => {
    if (!currentUser) return;
    const borrower = borrowers.find(b => b.email === currentUser.email) || borrowers[0];
    if (!borrower) {
      alert('Borrower profile not found.');
      return;
    }
    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ borrower_id: borrower.id, book_id: bookId })
      });
      if (res.ok) {
        alert('Book hold reservation placed successfully!');
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Student Registration
  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newStudent)
      });
      if (res.ok) {
        setShowAddStudentModal(false);
        setNewStudent({ name: '', email: '', phone: '', department: 'Software Engineering', student_id: '' });
        fetchData();
        alert('Student registered successfully!');
      } else {
        alert('Failed to register student.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Category Creation
  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCategory)
      });
      if (res.ok) {
        setShowAddCategoryModal(false);
        setNewCategory({ name: '', description: '' });
        fetchData();
        alert('Category added successfully!');
      } else {
        alert('Failed to add category.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Barcode quick search scan
  const handleBarcodeScan = (e: React.FormEvent) => {
    e.preventDefault();
    const found = books.find(b => b.isbn === barcodeInput || b.title.toLowerCase().includes(barcodeInput.toLowerCase()));
    if (found) {
      setSearchTerm(found.isbn);
      setBarcodeInput('');
      alert(`Scanned & Located: ${found.title} (${found.isbn}) on ${found.shelf_location}`);
    } else {
      alert('Book not found by barcode/ISBN.');
    }
  };

  // Switch role helper for demonstration
  const switchRole = (role: 'admin' | 'librarian' | 'student' | 'staff') => {
    if (role === 'admin') {
      setCurrentUser({ id: 1, name: 'System Administrator', email: 'admin@ambowoliso.edu.et', role: 'admin', department: 'ICT Directorate' });
    } else if (role === 'librarian') {
      setCurrentUser({ id: 2, name: 'Abebe Kebede (Librarian)', email: 'librarian@ambowoliso.edu.et', role: 'librarian', department: 'University Library' });
    } else if (role === 'student') {
      setCurrentUser({ id: 3, name: 'Chala Tadesse (Student)', email: 'student@ambowoliso.edu.et', role: 'student', department: 'Software Engineering', student_id: 'AUW/SWE/0123/14' });
    } else {
      setCurrentUser({ id: 4, name: 'Dr. Alemayehu Bekele (Staff)', email: 'staff@ambowoliso.edu.et', role: 'staff', department: 'Computer Science Dept' });
    }
    setActiveTab('dashboard');
  };

  // If not authenticated, render Login Page
  if (!isAuthenticated || !currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 flex items-center justify-center p-4 font-sans text-slate-800">
        <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 border border-slate-100 relative overflow-hidden">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white mx-auto shadow-lg mb-4">
              <BookOpen className="w-8 h-8" />
            </div>
            <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">AMBO UNIVERSITY</h1>
            <p className="text-xs text-blue-600 font-bold uppercase tracking-wider mt-1">Woliso Campus Library Management System</p>
            <p className="text-xs text-slate-500 mt-2">Sign in with your campus account credentials</p>
          </div>

          {loginError && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl font-medium">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Campus Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={e => setLoginEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-600"
                  placeholder="e.g. admin@ambowoliso.edu.et"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={e => setLoginPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-600"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-600/30 transition-all text-sm mt-2"
            >
              Secure Campus Login
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-100">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-3 text-center">Quick Demo Accounts (Click to test):</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => { setLoginEmail('admin@ambowoliso.edu.et'); setLoginPassword('password123'); }}
                className="p-2 bg-slate-50 hover:bg-blue-50 border border-slate-200 rounded-xl text-left transition-colors"
              >
                <div className="text-xs font-bold text-slate-800">Administrator</div>
                <div className="text-[10px] text-slate-500 truncate">admin@ambowoliso.edu.et</div>
              </button>

              <button
                onClick={() => { setLoginEmail('librarian@ambowoliso.edu.et'); setLoginPassword('password123'); }}
                className="p-2 bg-slate-50 hover:bg-blue-50 border border-slate-200 rounded-xl text-left transition-colors"
              >
                <div className="text-xs font-bold text-slate-800">Librarian</div>
                <div className="text-[10px] text-slate-500 truncate">librarian@ambowoliso.edu.et</div>
              </button>

              <button
                onClick={() => { setLoginEmail('student@ambowoliso.edu.et'); setLoginPassword('password123'); }}
                className="p-2 bg-slate-50 hover:bg-blue-50 border border-slate-200 rounded-xl text-left transition-colors"
              >
                <div className="text-xs font-bold text-slate-800">Student Portal</div>
                <div className="text-[10px] text-slate-500 truncate">student@ambowoliso.edu.et</div>
              </button>

              <button
                onClick={() => { setLoginEmail('staff@ambowoliso.edu.et'); setLoginPassword('password123'); }}
                className="p-2 bg-slate-50 hover:bg-blue-50 border border-slate-200 rounded-xl text-left transition-colors"
              >
                <div className="text-xs font-bold text-slate-800">Staff Portal</div>
                <div className="text-[10px] text-slate-500 truncate">staff@ambowoliso.edu.et</div>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isAdminOrLibrarian = currentUser.role === 'admin' || currentUser.role === 'librarian';

  return (
    <div className="min-h-screen bg-slate-100 flex font-sans text-slate-800">
      {/* Sidebar - Navy Blue */}
      <aside className={`bg-slate-900 text-white w-64 fixed inset-y-0 left-0 z-50 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out md:translate-x-0 flex flex-col shadow-xl`}>
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg text-white shadow-md">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-sm tracking-wide text-white">AMBO UNIVERSITY</h1>
              <p className="text-xs text-blue-400 font-medium">Woliso Campus Library</p>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="md:hidden text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {isAdminOrLibrarian ? 'Management Menu' : 'Student & Staff Portal'}
          </div>
          
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${activeTab === 'dashboard' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => setActiveTab('books')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${activeTab === 'books' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
          >
            <BookMarked className="w-4 h-4" />
            <span>Books Catalog</span>
          </button>

          <button
            onClick={() => setActiveTab('reservations')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${activeTab === 'reservations' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
          >
            <Calendar className="w-4 h-4" />
            <span>Hold Requests</span>
            {stats.reservationsCount > 0 && (
              <span className="ml-auto bg-blue-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {stats.reservationsCount}
              </span>
            )}
          </button>

          {isAdminOrLibrarian && (
            <>
              <button
                onClick={() => setActiveTab('categories')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${activeTab === 'categories' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
              >
                <Layers className="w-4 h-4" />
                <span>Categories</span>
              </button>

              <button
                onClick={() => setActiveTab('students')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${activeTab === 'students' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
              >
                <Users className="w-4 h-4" />
                <span>Students</span>
              </button>

              <button
                onClick={() => setActiveTab('staff')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${activeTab === 'staff' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
              >
                <UserCheck className="w-4 h-4" />
                <span>Staff</span>
              </button>

              <div className="pt-4 px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">Circulation</div>

              <button
                onClick={() => setActiveTab('borrowings')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${activeTab === 'borrowings' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
              >
                <BookmarkPlus className="w-4 h-4" />
                <span>Borrow & Returns</span>
              </button>

              <button
                onClick={() => setActiveTab('overdue')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${activeTab === 'overdue' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
              >
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span>Overdue Books</span>
                {stats.overdueCount > 0 && (
                  <span className="ml-auto bg-amber-500 text-slate-900 text-xs font-bold px-2 py-0.5 rounded-full">
                    {stats.overdueCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveTab('reports')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${activeTab === 'reports' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
              >
                <FileText className="w-4 h-4" />
                <span>Reports & Analytics</span>
              </button>
            </>
          )}

          <div className="pt-4 px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">Project Docs</div>
          <button
            onClick={() => setActiveTab('php-code')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${activeTab === 'php-code' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
          >
            <Code className="w-4 h-4 text-emerald-400" />
            <span>PHP / SQL Source</span>
          </button>
        </nav>

        {/* Footer User Info & Logout */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/50 flex items-center justify-between">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center font-bold text-white shrink-0">
              {currentUser.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-white truncate">{currentUser.name}</p>
              <p className="text-[10px] text-blue-400 capitalize">{currentUser.role} Account</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="text-slate-400 hover:text-red-400 p-2 rounded-lg transition-colors"
            title="Secure Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 md:ml-64 flex flex-col min-h-screen">
        {/* Top Navbar */}
        <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-6 sticky top-0 z-40 shadow-xs">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="md:hidden text-slate-600 hover:text-slate-900">
              <Menu className="w-6 h-6" />
            </button>
            <div>
              <h2 className="text-lg font-bold text-slate-800 capitalize">
                {activeTab === 'php-code' ? 'PHP & SQL Project Code Repository' : activeTab}
              </h2>
              <p className="text-xs text-slate-500">Ambo University Woliso Campus Library Management System</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Notification Bell with Dropdown & Automatic Read-All */}
            <div className="relative">
              <button
                onClick={async () => {
                  const nextState = !showNotificationDropdown;
                  setShowNotificationDropdown(nextState);
                  if (nextState && stats.unreadNotifications > 0) {
                    await fetch('/api/notifications/read-all', { method: 'PUT' });
                    fetchData();
                  }
                }}
                className={`relative p-2 text-slate-600 hover:text-blue-600 rounded-full hover:bg-slate-100 transition-colors ${stats.unreadNotifications > 0 ? 'animate-pulse' : ''}`}
                title="Notifications"
              >
                <Bell className={`w-5 h-5 ${stats.unreadNotifications > 0 ? 'text-blue-600' : ''}`} />
                {stats.unreadNotifications > 0 && (
                  <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-bounce">
                    {stats.unreadNotifications}
                  </span>
                )}
              </button>

              {showNotificationDropdown && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden">
                  <div className="p-3 bg-slate-900 text-white flex justify-between items-center text-xs font-bold">
                    <span>New Book Arrival Notifications</span>
                    <button onClick={() => setShowNotificationDropdown(false)} className="text-slate-400 hover:text-white">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 text-xs">
                    {notifications.map(n => (
                      <div key={n.id} className="p-3 hover:bg-slate-50 transition-colors">
                        <div className="flex justify-between items-start mb-1">
                          <span className="font-bold text-slate-800">{n.title}</span>
                          <span className="text-[10px] text-slate-400">{n.date}</span>
                        </div>
                        <p className="text-slate-600">{n.message}</p>
                      </div>
                    ))}
                    {notifications.length === 0 && (
                      <div className="p-4 text-center text-slate-400">No notifications.</div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
              <div className="text-right hidden sm:block">
                <div className="text-sm font-semibold text-slate-800">{currentUser.name}</div>
                <div className="text-xs text-blue-600 font-medium capitalize">{currentUser.role}</div>
              </div>
              <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                {currentUser.name.charAt(0)}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-6 overflow-y-auto">
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 rounded-2xl p-6 text-white shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                  <span className="bg-blue-500/30 text-blue-200 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
                    Woliso Campus Library
                  </span>
                  <h1 className="text-2xl font-bold mt-2">Welcome back, {currentUser.name}!</h1>
                  <p className="text-blue-200 text-sm mt-1 max-w-xl">
                    {isAdminOrLibrarian ? 'Manage books, monitor borrower transactions, hold requests, and track library assets efficiently.' : 'Search the library catalog, check book availability, and place hold reservations.'}
                  </p>
                </div>
                {isAdminOrLibrarian && (
                  <div className="flex gap-3">
                    <button
                      onClick={() => setShowAddBookModal(true)}
                      className="bg-white text-blue-900 hover:bg-blue-50 px-4 py-2.5 rounded-xl font-semibold text-sm shadow-md transition-all flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" /> Add New Book
                    </button>
                    <button
                      onClick={() => setShowBorrowModal(true)}
                      className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-xl font-semibold text-sm shadow-md transition-all flex items-center gap-2"
                    >
                      <BookmarkPlus className="w-4 h-4" /> Issue Book
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Books</p>
                    <h3 className="text-3xl font-extrabold text-slate-800 mt-1">{stats.totalBooks}</h3>
                    <p className="text-xs text-emerald-600 font-medium mt-1">Across {stats.totalCategories} categories</p>
                  </div>
                  <div className="bg-blue-50 text-blue-600 p-4 rounded-2xl shadow-inner">
                    <BookOpen className="w-7 h-7" />
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Available Books</p>
                    <h3 className="text-3xl font-extrabold text-emerald-600 mt-1">{stats.availableBooks}</h3>
                    <p className="text-xs text-slate-500 mt-1">Ready for checkout</p>
                  </div>
                  <div className="bg-emerald-50 text-emerald-600 p-4 rounded-2xl shadow-inner">
                    <BookMarked className="w-7 h-7" />
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Holds</p>
                    <h3 className="text-3xl font-extrabold text-blue-600 mt-1">{stats.reservationsCount}</h3>
                    <p className="text-xs text-blue-600 mt-1">Student book reservations</p>
                  </div>
                  <div className="bg-blue-50 text-blue-600 p-4 rounded-2xl shadow-inner">
                    <Calendar className="w-7 h-7" />
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Overdue Books</p>
                    <h3 className="text-3xl font-extrabold text-amber-600 mt-1">{stats.overdueCount}</h3>
                    <p className="text-xs text-amber-600 font-medium mt-1">Requires follow-up</p>
                  </div>
                  <div className="bg-amber-50 text-amber-600 p-4 rounded-2xl shadow-inner">
                    <AlertTriangle className="w-7 h-7" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'books' && (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
                <div className="relative w-full md:w-80">
                  <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search books by title, author, ISBN..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>

                {isAdminOrLibrarian && (
                  <form onSubmit={handleBarcodeScan} className="flex items-center gap-2 w-full md:w-auto">
                    <div className="relative flex-1 md:w-64">
                      <Barcode className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Scan Barcode / Enter ISBN..."
                        value={barcodeInput}
                        onChange={(e) => setBarcodeInput(e.target.value)}
                        className="w-full pl-10 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 font-mono"
                      />
                    </div>
                    <button type="submit" className="bg-slate-800 hover:bg-slate-900 text-white px-3 py-2 rounded-xl text-sm font-semibold shadow-xs whitespace-nowrap">
                      Scan
                    </button>
                  </form>
                )}

                <div className="flex items-center gap-3 w-full md:w-auto justify-end">
                  <select
                    value={selectedCategoryFilter}
                    onChange={(e) => setSelectedCategoryFilter(e.target.value)}
                    className="bg-slate-50 border border-slate-200 text-sm rounded-xl px-3 py-2 text-slate-700 focus:outline-none focus:border-blue-500"
                  >
                    <option value="">All Categories</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                  {isAdminOrLibrarian && (
                    <button
                      onClick={() => setShowAddBookModal(true)}
                      className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-md flex items-center gap-2 whitespace-nowrap"
                    >
                      <Plus className="w-4 h-4" /> Add Book
                    </button>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                        <th className="py-3.5 px-4">Title & Author</th>
                        <th className="py-3.5 px-4">ISBN / Barcode</th>
                        <th className="py-3.5 px-4">Category</th>
                        <th className="py-3.5 px-4">Rating & Borrows</th>
                        <th className="py-3.5 px-4 text-center">Availability</th>
                        <th className="py-3.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {books
                        .filter(b => {
                          const matchesSearch = b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                                b.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                                b.isbn.includes(searchTerm);
                          const matchesCat = selectedCategoryFilter ? b.category_id.toString() === selectedCategoryFilter : true;
                          return matchesSearch && matchesCat;
                        })
                        .map(b => (
                          <tr key={b.id} className="hover:bg-slate-50 transition-colors">
                            <td className="py-3.5 px-4">
                              <div className="font-bold text-slate-800">{b.title}</div>
                              <div className="text-xs text-slate-500">{b.author}</div>
                            </td>
                            <td className="py-3.5 px-4 font-mono text-xs text-slate-600">{b.isbn}</td>
                            <td className="py-3.5 px-4">
                              <span className="bg-slate-100 text-slate-700 text-xs px-2.5 py-1 rounded-md font-medium">
                                {b.category_name}
                              </span>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-1.5 font-bold text-amber-600">
                                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                                <span>{b.rating || 4.5}</span>
                                <span className="text-xs text-slate-400 font-normal">({b.borrow_count || 0} reads)</span>
                              </div>
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                                b.available_quantity > 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                              }`}>
                                {b.available_quantity} / {b.total_quantity} Available
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right space-x-2">
                              <button
                                onClick={() => handleReserveBook(b.id)}
                                className="bg-blue-50 text-blue-700 hover:bg-blue-100 px-3 py-1.5 rounded-lg text-xs font-semibold shadow-xs transition-colors"
                                title="Reserve Book"
                              >
                                Reserve
                              </button>
                              {isAdminOrLibrarian && (
                                <button
                                  onClick={() => handleDeleteBook(b.id)}
                                  className="text-slate-400 hover:text-red-600 p-1.5 rounded-lg transition-colors inline-block"
                                  title="Delete Book"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reservations' && (
            <div className="space-y-6">
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="font-bold text-slate-800 text-base">Book Hold Requests & Reservations</h3>
                <p className="text-xs text-slate-500 mt-1">Manage online reservations placed by campus students and faculty.</p>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                      <th className="py-3.5 px-4">Borrower Name</th>
                      <th className="py-3.5 px-4">Book Title</th>
                      <th className="py-3.5 px-4">Reservation Date</th>
                      <th className="py-3.5 px-4">Status</th>
                      {isAdminOrLibrarian && <th className="py-3.5 px-4 text-right">Action</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {reservations.map(r => (
                      <tr key={r.id} className="hover:bg-slate-50">
                        <td className="py-3.5 px-4 font-bold text-slate-800">{r.borrower_name}</td>
                        <td className="py-3.5 px-4 text-slate-700">{r.book_title}</td>
                        <td className="py-3.5 px-4 text-slate-500 text-xs">{r.reservation_date}</td>
                        <td className="py-3.5 px-4">
                          <span className="bg-blue-100 text-blue-800 px-2.5 py-1 rounded-full text-xs font-bold capitalize">
                            {r.status}
                          </span>
                        </td>
                        {isAdminOrLibrarian && (
                          <td className="py-3.5 px-4 text-right">
                            <button
                              onClick={() => alert(`Hold request for ${r.book_title} fulfilled.`)}
                              className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm"
                            >
                              Fulfill Hold
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'categories' && isAdminOrLibrarian && (
            <div className="space-y-6">
              <div className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="font-bold text-slate-800 text-base">Book Categories Management</h3>
                <button
                  onClick={() => setShowAddCategoryModal(true)}
                  className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-md flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" /> Add Category
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {categories.map(c => (
                  <div key={c.id} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="bg-blue-50 text-blue-700 text-xs font-bold px-2.5 py-1 rounded-lg">
                          Category ID: #{c.id}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">{c.book_count || 0} Books</span>
                      </div>
                      <h4 className="font-bold text-slate-800 text-lg mb-1">{c.name}</h4>
                      <p className="text-xs text-slate-500 leading-relaxed">{c.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'students' && isAdminOrLibrarian && (
            <div className="space-y-6">
              <div className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="font-bold text-slate-800 text-base">Registered University Students</h3>
                <button
                  onClick={() => setShowAddStudentModal(true)}
                  className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-md flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" /> Register Student
                </button>
              </div>
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                      <th className="py-3.5 px-4">Student Name</th>
                      <th className="py-3.5 px-4">Student ID</th>
                      <th className="py-3.5 px-4">Department</th>
                      <th className="py-3.5 px-4">Email</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {students.map(s => (
                      <tr key={s.id} className="hover:bg-slate-50">
                        <td className="py-3.5 px-4 font-bold text-slate-800">{s.name}</td>
                        <td className="py-3.5 px-4 font-mono text-xs text-blue-600 font-semibold">{s.student_id}</td>
                        <td className="py-3.5 px-4 text-slate-600">{s.department}</td>
                        <td className="py-3.5 px-4 text-slate-600">{s.email}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'staff' && isAdminOrLibrarian && (
            <div className="space-y-6">
              <div className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="font-bold text-slate-800 text-base">Registered University Faculty & Staff</h3>
              </div>
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                      <th className="py-3.5 px-4">Staff Name</th>
                      <th className="py-3.5 px-4">Department</th>
                      <th className="py-3.5 px-4">Email</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {staff.map(st => (
                      <tr key={st.id} className="hover:bg-slate-50">
                        <td className="py-3.5 px-4 font-bold text-slate-800">{st.name}</td>
                        <td className="py-3.5 px-4 text-slate-600">{st.department}</td>
                        <td className="py-3.5 px-4 text-slate-600">{st.email}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'borrowings' && isAdminOrLibrarian && (
            <div className="space-y-6">
              <div className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="font-bold text-slate-800 text-base">Book Circulation & Borrowing Transactions</h3>
                <button
                  onClick={() => setShowBorrowModal(true)}
                  className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-md flex items-center gap-2"
                >
                  <BookmarkPlus className="w-4 h-4" /> Issue Book
                </button>
              </div>
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                      <th className="py-3.5 px-4">Borrower</th>
                      <th className="py-3.5 px-4">Book Title</th>
                      <th className="py-3.5 px-4">Due Date</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {borrowings.map(t => (
                      <tr key={t.id} className="hover:bg-slate-50">
                        <td className="py-3.5 px-4 font-bold text-slate-800">{t.borrower_name}</td>
                        <td className="py-3.5 px-4 text-slate-700">{t.book_title}</td>
                        <td className="py-3.5 px-4 text-slate-500 text-xs">{t.due_date}</td>
                        <td className="py-3.5 px-4">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold capitalize ${
                            t.status === 'returned' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                          }`}>
                            {t.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {t.status !== 'returned' && (
                            <button
                              onClick={() => handleReturnBook(t.id)}
                              className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm"
                            >
                              Return
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'overdue' && isAdminOrLibrarian && (
            <div className="space-y-6">
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="font-bold text-slate-800 text-base">Overdue Books & Fine Management</h3>
              </div>
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                      <th className="py-3.5 px-4">Borrower Name</th>
                      <th className="py-3.5 px-4">Book Title</th>
                      <th className="py-3.5 px-4">Due Date</th>
                      <th className="py-3.5 px-4">Fine</th>
                      <th className="py-3.5 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {borrowings.filter(t => t.status === 'overdue').map(t => (
                      <tr key={t.id} className="hover:bg-slate-50">
                        <td className="py-3.5 px-4 font-bold text-slate-800">{t.borrower_name}</td>
                        <td className="py-3.5 px-4 text-slate-700">{t.book_title}</td>
                        <td className="py-3.5 px-4 text-red-600 text-xs">{t.due_date}</td>
                        <td className="py-3.5 px-4 font-bold text-red-600">50.00 ETB</td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={() => handleReturnBook(t.id)}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm"
                          >
                            Process Return
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'reports' && isAdminOrLibrarian && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
                <div>
                  <h3 className="font-bold text-slate-800 text-base">Ambo University Woliso Campus Library - Circulation & Analytics Report</h3>
                  <p className="text-xs text-slate-500">Official archived summary report for institutional record keeping.</p>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      const reportContent = `AMBO UNIVERSITY WOLISO CAMPUS LIBRARY - CIRCULATION REPORT\nDate: ${new Date().toLocaleDateString()}\nTotal Books: ${stats.totalBooks}\nAvailable: ${stats.availableBooks}\nBorrowed: ${stats.borrowedBooks}\nStudents: ${stats.studentsCount}\nStaff: ${stats.staffCount}\nOverdue: ${stats.overdueCount}`;
                      const blob = new Blob([reportContent], { type: 'text/plain;charset=utf-8' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `Ambo_Library_Circulation_Report_${new Date().toISOString().split('T')[0]}.txt`;
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-md flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" /> Download PDF / Archive
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-md flex items-center gap-2"
                  >
                    <Printer className="w-4 h-4" /> Print Report
                  </button>
                </div>
              </div>

              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
                  <h4 className="font-bold text-slate-800 text-base">Inventory Summary</h4>
                  <div className="flex justify-between text-sm py-2 border-b border-slate-100">
                    <span className="text-slate-600">Total Book Titles</span>
                    <span className="font-bold text-slate-800">{books.length}</span>
                  </div>
                  <div className="flex justify-between text-sm py-2 border-b border-slate-100">
                    <span className="text-slate-600">Total Volumes</span>
                    <span className="font-bold text-slate-800">{stats.totalBooks}</span>
                  </div>
                  <div className="flex justify-between text-sm py-2">
                    <span className="text-slate-600">Available Volumes</span>
                    <span className="font-bold text-emerald-600">{stats.availableBooks}</span>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
                  <h4 className="font-bold text-slate-800 text-base">Patron Statistics</h4>
                  <div className="flex justify-between text-sm py-2 border-b border-slate-100">
                    <span className="text-slate-600">Registered Students</span>
                    <span className="font-bold text-slate-800">{stats.studentsCount}</span>
                  </div>
                  <div className="flex justify-between text-sm py-2 border-b border-slate-100">
                    <span className="text-slate-600">Registered Staff</span>
                    <span className="font-bold text-slate-800">{stats.staffCount}</span>
                  </div>
                  <div className="flex justify-between text-sm py-2">
                    <span className="text-slate-600">Overdue Incidents</span>
                    <span className="font-bold text-amber-600">{stats.overdueCount}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'php-code' && (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h3 className="font-bold text-slate-800 text-lg mb-2">PHP & SQL Source Repository</h3>
                <div className="bg-slate-900 text-emerald-400 p-4 rounded-xl font-mono text-xs overflow-x-auto">
                  <pre>{`library-management-system/
├── index.php
├── login.php
├── dashboard.php
├── config/database.php
└── database/library_management.sql`}</pre>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Modals */}
      {showAddBookModal && isAdminOrLibrarian && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-800 text-lg">Add New Book to Catalog</h3>
              <button onClick={() => setShowAddBookModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateBook} className="space-y-4 text-sm">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Book Title</label>
                <input
                  type="text"
                  required
                  value={newBook.title}
                  onChange={e => setNewBook({ ...newBook, title: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Author</label>
                  <input
                    type="text"
                    required
                    value={newBook.author}
                    onChange={e => setNewBook({ ...newBook, author: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">ISBN / Barcode</label>
                  <input
                    type="text"
                    required
                    value={newBook.isbn}
                    onChange={e => setNewBook({ ...newBook, isbn: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={newBook.category_id}
                    onChange={e => setNewBook({ ...newBook, category_id: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-blue-500"
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Shelf Location</label>
                  <input
                    type="text"
                    value={newBook.shelf_location}
                    onChange={e => setNewBook({ ...newBook, shelf_location: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Publisher</label>
                  <input
                    type="text"
                    value={newBook.publisher}
                    onChange={e => setNewBook({ ...newBook, publisher: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Total Quantity</label>
                  <input
                    type="number"
                    min="1"
                    value={newBook.total_quantity}
                    onChange={e => setNewBook({ ...newBook, total_quantity: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddBookModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white font-semibold shadow-md"
                >
                  Save Book & Notify Students
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Student Registration Modal */}
      {showAddStudentModal && isAdminOrLibrarian && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-800 text-lg">Register New University Student</h3>
              <button onClick={() => setShowAddStudentModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateStudent} className="space-y-4 text-sm">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={newStudent.name}
                  onChange={e => setNewStudent({ ...newStudent, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-blue-500"
                  placeholder="e.g. Chala Tadesse"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Student ID Number</label>
                  <input
                    type="text"
                    required
                    value={newStudent.student_id}
                    onChange={e => setNewStudent({ ...newStudent, student_id: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-blue-500 font-mono"
                    placeholder="AUW/SWE/..."
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Department</label>
                  <input
                    type="text"
                    required
                    value={newStudent.department}
                    onChange={e => setNewStudent({ ...newStudent, department: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Campus Email</label>
                  <input
                    type="email"
                    required
                    value={newStudent.email}
                    onChange={e => setNewStudent({ ...newStudent, email: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={newStudent.phone}
                    onChange={e => setNewStudent({ ...newStudent, phone: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-blue-500"
                    placeholder="+251..."
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddStudentModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white font-semibold shadow-md"
                >
                  Register Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
