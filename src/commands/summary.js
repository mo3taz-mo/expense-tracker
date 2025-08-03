import chalk from 'chalk';
import inquirer from 'inquirer';
import { ExpenseManager } from '../models/ExpenseManager.js';
import { formatSummary, formatMonthlySummary, formatCurrency } from '../utils/formatters.js';

export async function showSummary(options) {
  const manager = new ExpenseManager();
  
  try {
    let { month, year } = options;
    
    // If month is specified, show monthly summary
    if (month) {
      const monthNum = parseInt(month);
      const yearNum = year ? parseInt(year) : new Date().getFullYear();
      
      if (monthNum < 1 || monthNum > 12) {
        throw new Error('Month must be between 1 and 12');
      }
      
      const monthlySummary = manager.getMonthlySummary(monthNum, yearNum);
      console.log(formatMonthlySummary(monthlySummary));
      
      // Show monthly expenses if any
      const monthlyExpenses = manager.getExpensesByMonth(monthNum, yearNum);
      if (monthlyExpenses.length > 0) {
        console.log(chalk.bold.yellow('\n📊 Top Categories This Month:'));
        const categories = {};
        monthlyExpenses.forEach(expense => {
          if (!categories[expense.category]) {
            categories[expense.category] = { count: 0, total: 0 };
          }
          categories[expense.category].count++;
          categories[expense.category].total += expense.amount;
        });
        
        Object.entries(categories)
          .sort(([,a], [,b]) => b.total - a.total)
          .slice(0, 5)
          .forEach(([category, data]) => {
            console.log(`  ${chalk.yellow(category.padEnd(15))} ${chalk.green(formatCurrency(data.total).padStart(10))} (${data.count} expenses)`);
          });
      }
      
      return;
    }
    
    // Show overall summary
    const summary = manager.getSummary();
    console.log(formatSummary(summary));
    
    // Show recent activity
    const allExpenses = manager.getAllExpenses();
    if (allExpenses.length > 0) {
      const recentExpenses = allExpenses
        .sort((a, b) => b.date - a.date)
        .slice(0, 5);
      
      console.log(chalk.bold.yellow('\n🕒 Recent Expenses:'));
      recentExpenses.forEach(expense => {
        console.log(`  ${chalk.cyan(expense.date.toLocaleDateString().padEnd(12))} ${expense.description.padEnd(25)} ${chalk.green(formatCurrency(expense.amount).padStart(10))}`);
      });
    }
    
  } catch (error) {
    console.error(chalk.red('❌ Error generating summary:'), error.message);
    process.exit(1);
  }
}

export async function setBudget(options) {
  const manager = new ExpenseManager();
  
  try {
    let { month, year, amount } = options;
    
    // Interactive mode if not all options provided
    if (!month || !amount) {
      const answers = await inquirer.prompt([
        {
          type: 'number',
          name: 'month',
          message: 'Enter month (1-12):',
          when: () => !month,
          validate: (input) => (input >= 1 && input <= 12) || 'Month must be between 1 and 12'
        },
        {
          type: 'number',
          name: 'year',
          message: 'Enter year:',
          default: new Date().getFullYear(),
          when: () => !year
        },
        {
          type: 'number',
          name: 'amount',
          message: 'Enter budget amount:',
          when: () => !amount,
          validate: (input) => input >= 0 || 'Budget amount must be positive'
        }
      ]);
      
      month = month || answers.month;
      year = year || answers.year;
      amount = amount || answers.amount;
    }
    
    const monthNum = parseInt(month);
    const yearNum = parseInt(year) || new Date().getFullYear();
    const budgetAmount = parseFloat(amount);
    
    manager.setBudget(monthNum, yearNum, budgetAmount);
    
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    
    console.log(chalk.green(`✅ Budget set successfully!`));
    console.log(chalk.gray(`Month: ${monthNames[monthNum - 1]} ${yearNum}`));
    console.log(chalk.gray(`Budget: ${formatCurrency(budgetAmount)}`));
    
    // Show current spending for this month if it's the current month
    const now = new Date();
    if (monthNum === now.getMonth() + 1 && yearNum === now.getFullYear()) {
      const monthlySummary = manager.getMonthlySummary(monthNum, yearNum);
      if (monthlySummary.total > 0) {
        console.log(chalk.cyan(`\nCurrent spending: ${formatCurrency(monthlySummary.total)}`));
        console.log(chalk.cyan(`Remaining: ${formatCurrency(monthlySummary.remaining)}`));
        
        if (monthlySummary.isOverBudget) {
          console.log(chalk.red(`⚠️  You're already over budget by ${formatCurrency(Math.abs(monthlySummary.remaining))}`));
        }
      }
    }
    
  } catch (error) {
    console.error(chalk.red('❌ Error setting budget:'), error.message);
    process.exit(1);
  }
}