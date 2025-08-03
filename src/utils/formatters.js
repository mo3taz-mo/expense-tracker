import chalk from 'chalk';

// Format currency
export function formatCurrency(amount) {
  return `$${amount.toFixed(2)}`;
}

// Format date
export function formatDate(date) {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

// Format expense for table display
export function formatExpenseRow(expense) {
  return [
    chalk.cyan(expense.id.toString()),
    expense.description.length > 30 ? expense.description.substring(0, 27) + '...' : expense.description,
    chalk.green(formatCurrency(expense.amount)),
    chalk.yellow(expense.category),
    formatDate(expense.date)
  ];
}

// Create a simple table
export function createTable(headers, rows) {
  const colWidths = headers.map((header, i) => 
    Math.max(header.length, ...rows.map(row => 
      typeof row[i] === 'string' ? stripAnsi(row[i]).length : row[i].toString().length
    ))
  );

  const separator = '+' + colWidths.map(w => '-'.repeat(w + 2)).join('+') + '+';
  
  let table = separator + '\n';
  
  // Headers
  table += '|' + headers.map((header, i) => 
    ` ${header.padEnd(colWidths[i])} `
  ).join('|') + '|\n';
  
  table += separator + '\n';
  
  // Rows
  rows.forEach(row => {
    table += '|' + row.map((cell, i) => {
      const cellStr = cell.toString();
      const padding = colWidths[i] - stripAnsi(cellStr).length;
      return ` ${cellStr}${' '.repeat(padding)} `;
    }).join('|') + '|\n';
  });
  
  table += separator;
  
  return table;
}

// Strip ANSI color codes for length calculation
function stripAnsi(str) {
  return str.replace(/\u001b\[[0-9;]*m/g, '');
}

// Format summary
export function formatSummary(summary) {
  let output = chalk.bold.blue('\n📊 Expense Summary\n');
  output += chalk.gray('═'.repeat(50)) + '\n';
  output += `${chalk.cyan('Total Expenses:')} ${chalk.green(formatCurrency(summary.total))}\n`;
  output += `${chalk.cyan('Number of Expenses:')} ${summary.count}\n`;
  output += `${chalk.cyan('Average Amount:')} ${chalk.green(formatCurrency(summary.average))}\n\n`;
  
  if (Object.keys(summary.categories).length > 0) {
    output += chalk.bold.yellow('📁 By Category:\n');
    Object.entries(summary.categories)
      .sort(([,a], [,b]) => b.total - a.total)
      .forEach(([category, data]) => {
        output += `  ${chalk.yellow(category.padEnd(15))} ${chalk.green(formatCurrency(data.total).padStart(10))} (${data.count} expenses)\n`;
      });
  }
  
  return output;
}

// Format monthly summary
export function formatMonthlySummary(summary) {
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  
  let output = chalk.bold.blue(`\n📅 ${monthNames[summary.month - 1]} ${summary.year} Summary\n`);
  output += chalk.gray('═'.repeat(50)) + '\n';
  output += `${chalk.cyan('Total Spent:')} ${chalk.green(formatCurrency(summary.total))}\n`;
  output += `${chalk.cyan('Number of Expenses:')} ${summary.count}\n`;
  
  if (summary.budget > 0) {
    output += `${chalk.cyan('Budget:')} ${chalk.green(formatCurrency(summary.budget))}\n`;
    
    if (summary.isOverBudget) {
      output += `${chalk.red('⚠️  Over Budget by:')} ${chalk.red(formatCurrency(Math.abs(summary.remaining)))}\n`;
    } else {
      output += `${chalk.cyan('Remaining:')} ${chalk.green(formatCurrency(summary.remaining))}\n`;
    }
  }
  
  return output;
}