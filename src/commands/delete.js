import chalk from 'chalk';
import inquirer from 'inquirer';
import { ExpenseManager } from '../models/ExpenseManager.js';
import { formatCurrency } from '../utils/formatters.js';

export async function deleteExpense(id, options) {
  const manager = new ExpenseManager();
  
  try {
    const expenseId = parseInt(id);
    
    if (isNaN(expenseId)) {
      throw new Error('Invalid expense ID. Please provide a numeric ID.');
    }
    
    // Find the expense first
    const expense = manager.getAllExpenses().find(e => e.id === expenseId);
    if (!expense) {
      throw new Error(`Expense with ID ${expenseId} not found`);
    }
    
    // Confirm deletion unless --force flag is used
    if (!options.force) {
      console.log(chalk.yellow('⚠️  You are about to delete the following expense:'));
      console.log(chalk.gray(`ID: ${expense.id}`));
      console.log(chalk.gray(`Description: ${expense.description}`));
      console.log(chalk.gray(`Amount: ${formatCurrency(expense.amount)}`));
      console.log(chalk.gray(`Category: ${expense.category}`));
      console.log(chalk.gray(`Date: ${expense.date.toLocaleDateString()}`));
      
      const { confirm } = await inquirer.prompt([
        {
          type: 'confirm',
          name: 'confirm',
          message: 'Are you sure you want to delete this expense?',
          default: false
        }
      ]);
      
      if (!confirm) {
        console.log(chalk.blue('Operation cancelled.'));
        return;
      }
    }
    
    // Delete the expense
    const deletedExpense = manager.deleteExpense(expenseId);
    
    console.log(chalk.green('✅ Expense deleted successfully!'));
    console.log(chalk.gray(`Deleted: ${deletedExpense.description} - ${formatCurrency(deletedExpense.amount)}`));
    
  } catch (error) {
    console.error(chalk.red('❌ Error deleting expense:'), error.message);
    process.exit(1);
  }
}