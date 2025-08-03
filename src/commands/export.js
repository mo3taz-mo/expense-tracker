import chalk from 'chalk';
import path from 'path';
import { ExpenseManager } from '../models/ExpenseManager.js';
import { exportToCSV } from '../utils/storage.js';

export function exportExpenses(options) {
  const manager = new ExpenseManager();
  
  try {
    let expenses = manager.getAllExpenses();
    let filename = options.output || `expenses_${new Date().toISOString().split('T')[0]}.csv`;
    
    // Filter by category if specified
    if (options.category) {
      expenses = manager.getExpensesByCategory(options.category);
      filename = options.output || `expenses_${options.category.toLowerCase()}_${new Date().toISOString().split('T')[0]}.csv`;
    }
    
    // Filter by month if specified
    if (options.month) {
      const month = parseInt(options.month);
      const year = options.year ? parseInt(options.year) : new Date().getFullYear();
      
      if (month < 1 || month > 12) {
        throw new Error('Month must be between 1 and 12');
      }
      
      expenses = manager.getExpensesByMonth(month, year);
      const monthNames = [
        'jan', 'feb', 'mar', 'apr', 'may', 'jun',
        'jul', 'aug', 'sep', 'oct', 'nov', 'dec'
      ];
      filename = options.output || `expenses_${monthNames[month - 1]}_${year}.csv`;
    }
    
    if (expenses.length === 0) {
      console.log(chalk.yellow('No expenses found to export.'));
      return;
    }
    
    // Ensure filename has .csv extension
    if (!filename.toLowerCase().endsWith('.csv')) {
      filename += '.csv';
    }
    
    // Resolve full path
    const fullPath = path.resolve(filename);
    
    // Export to CSV
    exportToCSV(expenses, fullPath);
    
    console.log(chalk.green('✅ Expenses exported successfully!'));
    console.log(chalk.gray(`File: ${fullPath}`));
    console.log(chalk.gray(`Records: ${expenses.length}`));
    
    // Calculate and show totals
    const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    console.log(chalk.gray(`Total Amount: $${total.toFixed(2)}`));
    
  } catch (error) {
    console.error(chalk.red('❌ Error exporting expenses:'), error.message);
    process.exit(1);
  }
}