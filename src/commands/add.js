import chalk from 'chalk';
import inquirer from 'inquirer';
import { ExpenseManager } from '../models/ExpenseManager.js';
import { formatCurrency } from '../utils/formatters.js';

export async function addExpense(options) {
  const manager = new ExpenseManager();
  
  try {
    let { description, amount, category } = options;
    
    // Interactive mode if not all options provided
    if (!description || !amount) {
      console.log(chalk.blue('💰 Add New Expense\n'));
      
      const existingCategories = manager.getCategories();
      const categoryChoices = [...existingCategories, 'Create new category'];
      
      const answers = await inquirer.prompt([
        {
          type: 'input',
          name: 'description',
          message: 'Enter expense description:',
          when: () => !description,
          validate: (input) => input.trim().length > 0 || 'Description is required'
        },
        {
          type: 'number',
          name: 'amount',
          message: 'Enter amount:',
          when: () => !amount,
          validate: (input) => input > 0 || 'Amount must be positive'
        },
        {
          type: 'list',
          name: 'categoryChoice',
          message: 'Select category:',
          choices: categoryChoices,
          when: () => !category && existingCategories.length > 0
        },
        {
          type: 'input',
          name: 'newCategory',
          message: 'Enter new category:',
          when: (answers) => answers.categoryChoice === 'Create new category' || (!category && existingCategories.length === 0),
          default: 'General'
        }
      ]);
      
      description = description || answers.description;
      amount = amount || answers.amount;
      category = category || answers.newCategory || answers.categoryChoice || 'General';
    }
    
    // Add the expense
    const expense = manager.addExpense(description, amount, category);
    
    console.log(chalk.green('✅ Expense added successfully!'));
    console.log(chalk.gray(`ID: ${expense.id}`));
    console.log(chalk.gray(`Description: ${expense.description}`));
    console.log(chalk.gray(`Amount: ${formatCurrency(expense.amount)}`));
    console.log(chalk.gray(`Category: ${expense.category}`));
    console.log(chalk.gray(`Date: ${expense.date.toLocaleDateString()}`));
    
    // Check budget warning
    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();
    const monthlySummary = manager.getMonthlySummary(currentMonth, currentYear);
    
    if (monthlySummary.isOverBudget) {
      console.log(chalk.red(`\n⚠️  Warning: You've exceeded your monthly budget by ${formatCurrency(Math.abs(monthlySummary.remaining))}`));
    } else if (monthlySummary.budget > 0 && monthlySummary.remaining < monthlySummary.budget * 0.1) {
      console.log(chalk.yellow(`\n⚠️  Warning: You're approaching your monthly budget limit. Remaining: ${formatCurrency(monthlySummary.remaining)}`));
    }
    
  } catch (error) {
    console.error(chalk.red('❌ Error adding expense:'), error.message);
    process.exit(1);
  }
}