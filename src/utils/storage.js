import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, '../../data');
const EXPENSES_FILE = path.join(DATA_DIR, 'expenses.json');

// Ensure data directory exists
function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

// Load expenses from file
export function loadExpenses() {
  ensureDataDir();
  
  try {
    if (fs.existsSync(EXPENSES_FILE)) {
      const data = fs.readFileSync(EXPENSES_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error loading expenses:', error.message);
  }
  
  // Return default structure if file doesn't exist or is corrupted
  return {
    expenses: [],
    budgets: []
  };
}

// Save expenses to file
export function saveExpenses(data) {
  ensureDataDir();
  
  try {
    fs.writeFileSync(EXPENSES_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (error) {
    console.error('Error saving expenses:', error.message);
    throw error;
  }
}

// Export expenses to CSV
export function exportToCSV(expenses, filePath) {
  const headers = ['ID', 'Description', 'Amount', 'Category', 'Date', 'Created At'];
  const csvContent = [
    headers.join(','),
    ...expenses.map(expense => [
      expense.id,
      `"${expense.description.replace(/"/g, '""')}"`, // Escape quotes
      expense.amount,
      `"${expense.category}"`,
      expense.date.toISOString().split('T')[0], // Date only
      expense.createdAt.toISOString()
    ].join(','))
  ].join('\n');

  fs.writeFileSync(filePath, csvContent, 'utf8');
}