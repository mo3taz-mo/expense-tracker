import chalk from 'chalk';
import { ExpenseManager } from '../models/ExpenseManager.js';
import { createTable, formatExpenseRow } from '../utils/formatters.js';

export function listExpenses(options) {
  const manager = new ExpenseManager();
  
  try {
    let expenses = manager.getAllExpenses();
    let title = '📋 All Expenses';
    
    // Filter by category if specified
    if (options.category) {
      expenses = manager.getExpensesByCategory(options.category);
      title = `📋 Expenses in "${options.category}" category`;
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
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
      ];
      title = `📋 Expenses for ${monthNames[month - 1]} ${year}`;
    }
    
    if (expenses.length === 0) {
      console.log(chalk.yellow('No expenses found matching your criteria.'));
      return;
    }
    
    // Sort expenses by date (newest first)
    expenses.sort((a, b) => b.date - a.date);
    
    console.log(chalk.bold.blue(`\n${title}\n`));
    
    const headers = ['ID', 'Description', 'Amount', 'Category', 'Date'];
    const rows = expenses.map(formatExpenseRow);
    
    console.log(createTable(headers, rows));
    
    // Show summary
    const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    console.log(chalk.cyan(`\nTotal: ${chalk.green('$' + total.toFixed(2))} | Count: ${expenses.length}`));
    
  } catch (error) {
    console.error(chalk.red('❌ Error listing expenses:'), error.message);
    process.exit(1);
  }
}