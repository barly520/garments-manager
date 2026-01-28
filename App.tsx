import React, { useState, useEffect, useCallback } from 'react';
import { CategoryId, FactoryData, Staff, Product, Entry, Expense } from './types';
import { CATEGORIES, INITIAL_PRODUCTS, STORAGE_KEY } from './constants';
import { generateId } from './utils/helpers';
import Dashboard from './components/Dashboard';
import StaffList from './components/StaffList';
import StaffProfile from './components/StaffProfile';
import ProductSettings from './components/ProductSettings';
import ExpenseManager from './components/ExpenseManager';

const App: React.FC = () => {
  const [data, setData] = useState<FactoryData>({
    products: INITIAL_PRODUCTS,
    staff: [],
    expenses: [],
  });
  const [currentPage, setCurrentPage] = useState<'dashboard' | 'list' | 'profile' | 'settings' | 'expenses'>('dashboard');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | null>(null);
  const [selectedStaffId, setSelectedStaffId] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setData({
          ...parsed,
          expenses: parsed.expenses || [] // Ensure expenses exist for older versions
        });
      } catch (e) {
        console.error("Failed to parse saved data", e);
      }
    }
  }, []);

  const saveData = useCallback((newData: FactoryData) => {
    setData(newData);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
  }, []);

  const handleBackup = () => {
    const dataStr = JSON.stringify(data, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `factory_backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const addStaff = (name: string, phone: string, categoryId: CategoryId) => {
    const newStaff: Staff = { id: generateId(), name, phone, categoryId, entries: [] };
    saveData({ ...data, staff: [...data.staff, newStaff] });
  };

  const deleteStaff = (id: string) => {
    if (window.confirm('আপনি কি নিশ্চিত যে এই স্টাফকে ডিলিট করতে চান?')) {
      saveData({ ...data, staff: data.staff.filter(s => s.id !== id) });
    }
  };

  const addProduct = (name: string) => {
    const newProduct: Product = { id: generateId(), name };
    saveData({ ...data, products: [...data.products, newProduct] });
  };

  const deleteProduct = (id: string) => {
    saveData({ ...data, products: data.products.filter(p => p.id !== id) });
  };

  const addEntry = (staffId: string, entry: Omit<Entry, 'id'>) => {
    const updatedStaff = data.staff.map(s => {
      if (s.id === staffId) {
        return { ...s, entries: [...s.entries, { ...entry, id: generateId() }] };
      }
      return s;
    });
    saveData({ ...data, staff: updatedStaff });
  };

  const deleteEntry = (staffId: string, entryId: string) => {
    const updatedStaff = data.staff.map(s => {
      if (s.id === staffId) {
        return { ...s, entries: s.entries.filter(e => e.id !== entryId) };
      }
      return s;
    });
    saveData({ ...data, staff: updatedStaff });
  };

  const addExpense = (purpose: string, amount: number, date: string) => {
    const newExpense: Expense = { id: generateId(), purpose, amount, date };
    saveData({ ...data, expenses: [newExpense, ...data.expenses] });
  };

  const deleteExpense = (id: string) => {
    if (window.confirm('এই খরচটি কি ডিলিট করতে চান?')) {
      saveData({ ...data, expenses: data.expenses.filter(e => e.id !== id) });
    }
  };

  const goHome = () => {
    setCurrentPage('dashboard');
    setSelectedCategory(null);
    setSelectedStaffId(null);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="bg-slate-800 text-white p-4 shadow-lg no-print">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-xl md:text-2xl font-bold flex items-center gap-2 cursor-pointer" onClick={goHome}>
            🏭 <span className="hidden sm:inline">ফ্যাক্টরি ম্যানেজার</span> v3
          </h1>
          <div className="flex gap-2">
            <button onClick={handleBackup} className="px-3 py-1 text-sm bg-slate-700 hover:bg-slate-600 border border-slate-500 rounded transition">💾 ব্যাকআপ</button>
            <button onClick={goHome} className="px-3 py-1 text-sm bg-blue-600 hover:bg-blue-500 rounded transition">🏠 হোম</button>
          </div>
        </div>
      </nav>

      <main className="flex-grow container mx-auto px-4 py-6 md:px-6">
        {currentPage === 'dashboard' && (
          <Dashboard 
            categories={CATEGORIES} 
            onCategoryClick={(catId) => { setSelectedCategory(catId); setCurrentPage('list'); }}
            onSettingsClick={() => setCurrentPage('settings')}
            onExpensesClick={() => setCurrentPage('expenses')}
            staff={data.staff}
            expenses={data.expenses}
          />
        )}

        {currentPage === 'list' && selectedCategory && (
          <StaffList 
            category={CATEGORIES.find(c => c.id === selectedCategory)!}
            staffList={data.staff.filter(s => s.categoryId === selectedCategory)}
            onAddStaff={(name, phone) => addStaff(name, phone, selectedCategory)}
            onStaffClick={(id) => { setSelectedStaffId(id); setCurrentPage('profile'); }}
            onDeleteStaff={deleteStaff}
          />
        )}

        {currentPage === 'profile' && selectedStaffId && (
          <StaffProfile 
            staff={data.staff.find(s => s.id === selectedStaffId)!}
            products={data.products}
            onAddEntry={(entry) => addEntry(selectedStaffId, entry)}
            onDeleteEntry={(entryId) => deleteEntry(selectedStaffId, entryId)}
            onBack={() => setCurrentPage('list')}
          />
        )}

        {currentPage === 'settings' && (
          <ProductSettings 
            products={data.products}
            onAddProduct={addProduct}
            onDeleteProduct={deleteProduct}
            onBack={goHome}
          />
        )}

        {currentPage === 'expenses' && (
          <ExpenseManager 
            expenses={data.expenses}
            onAddExpense={addExpense}
            onDeleteExpense={deleteExpense}
            onBack={goHome}
          />
        )}
      </main>

      <footer className="bg-white border-t p-4 text-center text-gray-500 text-sm no-print">
        &copy; {new Date().getFullYear()} গারমেন্টস ফ্যাক্টরি ম্যানেজমেন্ট সিস্টেম | v3.0.0
      </footer>
    </div>
  );
};

export default App;