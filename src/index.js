#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import { addExpense } from './commands/add.js';
import { listExpenses } from './commands/list.js';
import { deleteExpense } from './commands/delete.js';
import { updateExpense } from './commands/update.js';
import { showSummary, setBudget } from './commands/summary.js';
import { exportExpenses } from './commands/export.js';

const program = new Command();

// Configure the main program
program
  .name('expense-tracker')
  .description('A command-line expense tracker to manage your finances')
  .version('1.0.0');

// Add expense command
program
  .command('add')
  .description('Add a new expense')
  .option('-d, --description <description>', 'expense description')
  .option('-a, --amount <amount>', 'expense amount')
  .option('-c, --category <category>', 'expense category')
  .action(addExpense);

// List expenses command
program
  .command('list')
  .description('List all expenses')
  .option('-c, --category <category>', 'filter by category')
  .option('-m, --month <month>', 'filter by month (1-12)')
  .option('-y, --year <year>', 'filter by year')
  .action(listExpenses);

// Update expense command
program
  .command('update <id>')
  .description('Update an existing expense')
  .option('-d, --description <description>', 'new description')
  .option('-a, --amount <amount>', 'new amount')
  .option('-c, --category <category>', 'new category')
  .option('--date <date>', 'new date (YYYY-MM-DD)')
  .action(updateExpense);

// Delete expense command
program
  .command('delete <id>')
  .description('Delete an expense')
  .option('-f, --force', 'force deletion without confirmation')
  .action(deleteExpense);

// Summary command
program
  .command('summary')
  .description('Show expense summary')
  .option('-m, --month <month>', 'show summary for specific month (1-12)')
  .option('-y, --year <year>', 'year for monthly summary')
  .action(showSummary);

// Budget command
program
  .command('budget')
  .description('Set monthly budget')
  .option('-m, --month <month>', 'month (1-12)')
  .option('-y, --year <year>', 'year')
  .option('-a, --amount <amount>', 'budget amount')
  .action(setBudget);

// Export command
program
  .command('export')
  .description('Export expenses to CSV')
  .option('-o, --output <filename>', 'output filename')
  .option('-c, --category <category>', 'filter by category')
  .option('-m, --month <month>', 'filter by month (1-12)')
  .option('-y, --year <year>', 'filter by year')
  .action(exportExpenses);

// Interactive mode command
program
  .command('interactive')
  .alias('i')
  .description('Start interactive mode')
  .action(async () => {
    const { default: inquirer } = await import('inquirer');
    
    console.log(chalk.blue.bold('\n💰 Welcome to Expense Tracker Interactive Mode!\n'));
    
    const mainLoop = async () => {
      const { action } = await inquirer.prompt([
        {
          type: 'list',
          name: 'action',
          message: 'What would you like to do?',
          choices: [
            { name: '➕ Add new expense', value: 'add' },
            { name: '📋 List expenses', value: 'list' },
            { name: '✏️  Update expense', value: 'update' },
            { name: '🗑️  Delete expense', value: 'delete' },
            { name: '📊 View summary', value: 'summary' },
            { name: '💰 Set budget', value: 'budget' },
            { name: '📤 Export to CSV', value: 'export' },
            { name: '🚪 Exit', value: 'exit' }
          ]
        }
      ]);
      
      switch (action) {
        case 'add':
          await addExpense({});
          break;
        case 'list':
          const { listFilter } = await inquirer.prompt([
            {
              type: 'list',
              name: 'listFilter',
              message: 'How would you like to filter?',
              choices: ['All expenses', 'By category', 'By month']
            }
          ]);
          
          if (listFilter === 'By category') {
            const { category } = await inquirer.prompt([
              { type: 'input', name: 'category', message: 'Enter category:' }
            ]);
            listExpenses({ category });
          } else if (listFilter === 'By month') {
            const { month, year } = await inquirer.prompt([
              { type: 'number', name: 'month', message: 'Enter month (1-12):', validate: (input) => input >= 1 && input <= 12 },
              { type: 'number', name: 'year', message: 'Enter year:', default: new Date().getFullYear() }
            ]);
            listExpenses({ month, year });
          } else {
            listExpenses({});
          }
          break;
        case 'update':
          const { updateId } = await inquirer.prompt([
            { type: 'number', name: 'updateId', message: 'Enter expense ID to update:' }
          ]);
          await updateExpense(updateId, {});
          break;
        case 'delete':
          const { deleteId } = await inquirer.prompt([
            { type: 'number', name: 'deleteId', message: 'Enter expense ID to delete:' }
          ]);
          await deleteExpense(deleteId, {});
          break;
        case 'summary':
          const { summaryType } = await inquirer.prompt([
            {
              type: 'list',
              name: 'summaryType',
              message: 'What summary would you like?',
              choices: ['Overall summary', 'Monthly summary']
            }
          ]);
          
          if (summaryType === 'Monthly summary') {
            const { month, year } = await inquirer.prompt([
              { type: 'number', name: 'month', message: 'Enter month (1-12):', validate: (input) => input >= 1 && input <= 12 },
              { type: 'number', name: 'year', message: 'Enter year:', default: new Date().getFullYear() }
            ]);
            await showSummary({ month, year });
          } else {
            await showSummary({});
          }
          break;
        case 'budget':
          await setBudget({});
          break;
        case 'export':
          await exportExpenses({});
          break;
        case 'exit':
          console.log(chalk.blue('👋 Thank you for using Expense Tracker!'));
          process.exit(0);
      }
      
      console.log(); // Empty line for spacing
      
      const { continue: continueApp } = await inquirer.prompt([
        {
          type: 'confirm',
          name: 'continue',
          message: 'Would you like to perform another action?',
          default: true
        }
      ]);
      
      if (continueApp) {
        await mainLoop();
      } else {
        console.log(chalk.blue('👋 Thank you for using Expense Tracker!'));
        process.exit(0);
      }
    };
    
    await mainLoop();
  });

// Help command that shows examples
program
  .command('help-examples')
  .description('Show usage examples')
  .action(() => {
    console.log(chalk.blue.bold('\n💰 Expense Tracker - Usage Examples\n'));
    
    console.log(chalk.yellow('📝 Adding expenses:'));
    console.log('  expense-tracker add -d "Coffee" -a 4.50 -c "Food"');
    console.log('  expense-tracker add  # Interactive mode\n');
    
    console.log(chalk.yellow('📋 Listing expenses:'));
    console.log('  expense-tracker list');
    console.log('  expense-tracker list -c "Food"');
    console.log('  expense-tracker list -m 12 -y 2024\n');
    
    console.log(chalk.yellow('✏️  Updating expenses:'));
    console.log('  expense-tracker update 1 -a 5.00');
    console.log('  expense-tracker update 1  # Interactive mode\n');
    
    console.log(chalk.yellow('🗑️  Deleting expenses:'));
    console.log('  expense-tracker delete 1');
    console.log('  expense-tracker delete 1 --force\n');
    
    console.log(chalk.yellow('📊 Viewing summaries:'));
    console.log('  expense-tracker summary');
    console.log('  expense-tracker summary -m 12 -y 2024\n');
    
    console.log(chalk.yellow('💰 Setting budgets:'));
    console.log('  expense-tracker budget -m 12 -y 2024 -a 1000\n');
    
    console.log(chalk.yellow('📤 Exporting data:'));
    console.log('  expense-tracker export');
    console.log('  expense-tracker export -c "Food" -o food_expenses.csv\n');
    
    console.log(chalk.yellow('🎮 Interactive mode:'));
    console.log('  expense-tracker interactive\n');
  });

// Error handling
program.exitOverride();

try {
  program.parse();
} catch (err) {
  if (err.code === 'commander.help') {
    process.exit(0);
  } else if (err.code === 'commander.unknownCommand' || err.code === 'commander.unknownOption') {
    console.error(chalk.red('❌ ' + err.message));
    console.log(chalk.blue('\nRun "expense-tracker help-examples" to see usage examples.'));
    process.exit(1);
  } else {
    console.error(chalk.red('❌ An unexpected error occurred:'), err.message);
    process.exit(1);
  }
}

// If no command provided, show help
if (process.argv.length === 2) {
  program.help();
}