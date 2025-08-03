import chalk from 'chalk';
import inquirer from 'inquirer';
import { ExpenseManager } from '../models/ExpenseManager.js';
import { formatCurrency } from '../utils/formatters.js';

export async function updateExpense(id, options) {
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
    
    console.log(chalk.blue('✏️  Update Expense\n'));
    console.log(chalk.gray('Current values:'));
    console.log(chalk.gray(`Description: ${expense.description}`));
    console.log(chalk.gray(`Amount: ${formatCurrency(expense.amount)}`));
    console.log(chalk.gray(`Category: ${expense.category}`));
    console.log(chalk.gray(`Date: ${expense.date.toLocaleDateString()}\n`));
    
    let { description, amount, category, date } = options;
    
    // Interactive mode if not all options provided
    if (!description && !amount && !category && !date) {
      const existingCategories = manager.getCategories();
      const categoryChoices = [...existingCategories, 'Create new category', 'Keep current'];
      
      const answers = await inquirer.prompt([
        {
          type: 'input',
          name: 'description',
          message: 'New description (press Enter to keep current):',
          default: expense.description
        },
        {
          type: 'number',
          name: 'amount',
          message: 'New amount (press Enter to keep current):',
          default: expense.amount,
          validate: (input) => input > 0 || 'Amount must be positive'
        },
        {
          type: 'list',
          name: 'categoryChoice',
          message: 'Select category:',
          choices: categoryChoices,
          default: existingCategories.includes(expense.category) ? expense.category : 'Keep current'
        },
        {
          type: 'input',
          name: 'newCategory',
          message: 'Enter new category:',
          when: (answers) => answers.categoryChoice === 'Create new category'
        },
        {
          type: 'input',
          name: 'date',
          message: 'New date (YYYY-MM-DD, press Enter to keep current):',
          default: expense.date.toISOString().split('T')[0],
          validate: (input) => {
            if (!input) return true;
            const date = new Date(input);
            return !isNaN(date.getTime()) || 'Please enter a valid date in YYYY-MM-DD format';
          }
        }
      ]);
      
      // Process answers
      description = answers.description !== expense.description ? answers.description : undefined;
      amount = answers.amount !== expense.amount ? answers.amount : undefined;
      
      if (answers.categoryChoice === 'Create new category') {
        category = answers.newCategory;
      } else if (answers.categoryChoice !== 'Keep current' && answers.categoryChoice !== expense.category) {
        category = answers.categoryChoice;
      }
      
      date = answers.date !== expense.date.toISOString().split('T')[0] ? answers.date : undefined;
    }
    
    // Prepare updates object
    const updates = {};
    if (description !== undefined) updates.description = description;
    if (amount !== undefined) updates.amount = amount;
    if (category !== undefined) updates.category = category;
    if (date !== undefined) updates.date = date;
    
    // Check if any updates were made
    if (Object.keys(updates).length === 0) {
      console.log(chalk.blue('No changes made.'));
      return;
    }
    
    // Update the expense
    const updatedExpense = manager.updateExpense(expenseId, updates);
    
    console.log(chalk.green('✅ Expense updated successfully!'));
    console.log(chalk.gray('Updated values:'));
    console.log(chalk.gray(`Description: ${updatedExpense.description}`));
    console.log(chalk.gray(`Amount: ${formatCurrency(updatedExpense.amount)}`));
    console.log(chalk.gray(`Category: ${updatedExpense.category}`));
    console.log(chalk.gray(`Date: ${updatedExpense.date.toLocaleDateString()}`));
    
  } catch (error) {
    console.error(chalk.red('❌ Error updating expense:'), error.message);
    process.exit(1);
  }
}