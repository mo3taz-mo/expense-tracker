import { Expense } from './Expense.js';
import { loadExpenses, saveExpenses } from '../utils/storage.js';

export class ExpenseManager {
  constructor() {
    this.expenses = [];
    this.budgets = new Map(); // monthYear -> budget amount
    this.loadData();
  }

  // Load expenses and budgets from storage
  loadData() {
    const data = loadExpenses();
    this.expenses = data.expenses.map(expenseData => Expense.fromJSON(expenseData));
    this.budgets = new Map(data.budgets || []);
  }

  // Save expenses and budgets to storage
  saveData() {
    const data = {
      expenses: this.expenses.map(expense => expense.toJSON()),
      budgets: Array.from(this.budgets.entries())
    };
    saveExpenses(data);
  }

  // Generate unique ID
  generateId() {
    const existingIds = this.expenses.map(e => e.id);
    let id = 1;
    while (existingIds.includes(id)) {
      id++;
    }
    return id;
  }

  // Add new expense
  addExpense(description, amount, category = 'General', date = new Date()) {
    const validationErrors = Expense.validate(description, amount, category);
    if (validationErrors.length > 0) {
      throw new Error(`Validation failed: ${validationErrors.join(', ')}`);
    }

    const id = this.generateId();
    const expense = new Expense(id, description, amount, category, date);
    this.expenses.push(expense);
    this.saveData();
    return expense;
  }

  // Update existing expense
  updateExpense(id, updates) {
    const expense = this.expenses.find(e => e.id === id);
    if (!expense) {
      throw new Error(`Expense with ID ${id} not found`);
    }

    // Validate updates
    const description = updates.description || expense.description;
    const amount = updates.amount !== undefined ? updates.amount : expense.amount;
    const category = updates.category || expense.category;

    const validationErrors = Expense.validate(description, amount, category);
    if (validationErrors.length > 0) {
      throw new Error(`Validation failed: ${validationErrors.join(', ')}`);
    }

    // Apply updates
    if (updates.description) expense.description = updates.description;
    if (updates.amount !== undefined) expense.amount = parseFloat(updates.amount);
    if (updates.category) expense.category = updates.category;
    if (updates.date) expense.date = new Date(updates.date);

    this.saveData();
    return expense;
  }

  // Delete expense
  deleteExpense(id) {
    const index = this.expenses.findIndex(e => e.id === id);
    if (index === -1) {
      throw new Error(`Expense with ID ${id} not found`);
    }

    const deletedExpense = this.expenses.splice(index, 1)[0];
    this.saveData();
    return deletedExpense;
  }

  // Get all expenses
  getAllExpenses() {
    return [...this.expenses];
  }

  // Get expenses by category
  getExpensesByCategory(category) {
    return this.expenses.filter(e => e.category.toLowerCase() === category.toLowerCase());
  }

  // Get expenses for a specific month
  getExpensesByMonth(month, year = new Date().getFullYear()) {
    return this.expenses.filter(expense => {
      const expenseDate = expense.date;
      return expenseDate.getMonth() === month - 1 && expenseDate.getFullYear() === year;
    });
  }

  // Get expense summary
  getSummary() {
    const total = this.expenses.reduce((sum, expense) => sum + expense.amount, 0);
    const count = this.expenses.length;
    const categories = {};

    this.expenses.forEach(expense => {
      if (!categories[expense.category]) {
        categories[expense.category] = { count: 0, total: 0 };
      }
      categories[expense.category].count++;
      categories[expense.category].total += expense.amount;
    });

    return {
      total,
      count,
      categories,
      average: count > 0 ? total / count : 0
    };
  }

  // Get monthly summary
  getMonthlySummary(month, year = new Date().getFullYear()) {
    const monthlyExpenses = this.getExpensesByMonth(month, year);
    const total = monthlyExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    const monthKey = `${year}-${month.toString().padStart(2, '0')}`;
    const budget = this.budgets.get(monthKey) || 0;

    return {
      month,
      year,
      total,
      count: monthlyExpenses.length,
      budget,
      remaining: budget - total,
      isOverBudget: budget > 0 && total > budget
    };
  }

  // Set monthly budget
  setBudget(month, year, amount) {
    if (amount < 0) {
      throw new Error('Budget amount must be positive');
    }
    const monthKey = `${year}-${month.toString().padStart(2, '0')}`;
    this.budgets.set(monthKey, parseFloat(amount));
    this.saveData();
  }

  // Get all categories
  getCategories() {
    const categories = new Set(this.expenses.map(e => e.category));
    return Array.from(categories).sort();
  }
}