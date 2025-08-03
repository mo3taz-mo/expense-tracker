# 💰 Expense Tracker

A powerful command-line expense tracker application built with Node.js and ESM modules. Manage your finances efficiently with features like budgeting, categorization, and CSV exports.

## ✨ Features

### Core Features
- ➕ **Add Expenses** - Record expenses with description, amount, and category
- ✏️ **Update Expenses** - Modify existing expense details
- 🗑️ **Delete Expenses** - Remove expenses with confirmation
- 📋 **List Expenses** - View all expenses or filter by category/month
- 📊 **Expense Summary** - Get detailed spending insights
- 💰 **Monthly Budgets** - Set budgets and get overspending warnings

### Advanced Features
- 🏷️ **Categories** - Organize expenses by categories (Food, Transport, etc.)
- 📅 **Monthly Filtering** - View expenses for specific months/years
- 📤 **CSV Export** - Export data for external analysis
- 🎮 **Interactive Mode** - User-friendly menu-driven interface
- 🎨 **Colorful Output** - Beautiful, easy-to-read console interface
- ⚡ **Fast Performance** - Efficient JSON-based data storage

## 🚀 Quick Start

### Prerequisites
- Node.js 18.0.0 or higher
- pnpm (recommended) or npm

### Installation

1. **Clone or create the project:**
```bash
mkdir expense-tracker
cd expense-tracker
```

2. **Initialize with pnpm:**
```bash
pnpm init
```

3. **Install dependencies:**
```bash
pnpm install commander chalk inquirer date-fns
```

4. **Create project structure:**
```bash
mkdir -p src/{models,commands,utils} data
```

5. **Make executable:**
```bash
chmod +x src/index.js
```

6. **Optional - Link globally:**
```bash
npm link
```

### First Run

Start with interactive mode for a guided experience:
```bash
node src/index.js interactive
```

Or add your first expense directly:
```bash
node src/index.js add -d "Coffee" -a 4.50 -c "Food"
```

## 📖 Usage

### Basic Commands

#### Adding Expenses
```bash
# Interactive mode (recommended for first-time users)
expense-tracker add

# Direct command
expense-tracker add -d "Lunch at cafe" -a 15.50 -c "Food"
expense-tracker add -d "Bus ticket" -a 2.75 -c "Transport"
expense-tracker add -d "Movie tickets" -a 24.00 -c "Entertainment"
```

#### Listing Expenses
```bash
# Show all expenses
expense-tracker list

# Filter by category
expense-tracker list -c "Food"

# Filter by month (current year)
expense-tracker list -m 12

# Filter by specific month and year
expense-tracker list -m 6 -y 2024
```

#### Updating Expenses
```bash
# Interactive update
expense-tracker update 1

# Direct update
expense-tracker update 1 -d "Expensive lunch" -a 18.00
expense-tracker update 2 -c "Groceries"
```

#### Deleting Expenses
```bash
# With confirmation
expense-tracker delete 1

# Force delete (no confirmation)
expense-tracker delete 1 --force
```

### Advanced Features

#### Viewing Summaries
```bash
# Overall summary
expense-tracker summary

# Monthly summary
expense-tracker summary -m 12 -y 2024
```

#### Budget Management
```bash
# Set budget interactively
expense-tracker budget

# Set budget directly
expense-tracker budget -m 12 -y 2024 -a 1000
```

#### Exporting Data
```bash
# Export all expenses
expense-tracker export

# Export with custom filename
expense-tracker export -o "december_expenses.csv"

# Export specific category
expense-tracker export -c "Food" -o "food_expenses.csv"

# Export specific month
expense-tracker export -m 12 -y 2024 -o "december_2024.csv"
```

#### Interactive Mode
```bash
# Start interactive menu
expense-tracker interactive
# or
expense-tracker i
```

### Getting Help
```bash
# Show all commands
expense-tracker --help

# Show usage examples
expense-tracker help-examples
```

## 📁 Project Structure

```
expense-tracker/
├── src/
│   ├── index.js              # Main application entry point
│   ├── models/
│   │   ├── Expense.js        # Expense data model
│   │   └── ExpenseManager.js # Business logic and data management
│   ├── commands/
│   │   ├── add.js           # Add expense command
│   │   ├── update.js        # Update expense command
│   │   ├── delete.js        # Delete expense command
│   │   ├── list.js          # List expenses command
│   │   ├── summary.js       # Summary and budget commands
│   │   └── export.js        # CSV export command
│   └── utils/
│       ├── storage.js       # File I/O operations
│       └── formatters.js    # Display formatting utilities
├── data/
│   └── expenses.json        # Data storage (auto-created)
├── package.json
└── README.md
```

## 💡 Usage Examples

### Daily Workflow
```bash
# Morning: Add breakfast expense
expense-tracker add -d "Breakfast" -a 8.50 -c "Food"

# Lunch: Quick add
expense-tracker add -d "Lunch" -a 12.00 -c "Food"

# Evening: Check today's spending
expense-tracker list -m $(date +%m)

# End of month: Review and set next month's budget
expense-tracker summary -m $(date +%m)
expense-tracker budget -m $(($(date +%m) + 1)) -a 800
```

### Monthly Review
```bash
# Get monthly summary
expense-tracker summary -m 12

# Export for spreadsheet analysis
expense-tracker export -m 12 -o "december_review.csv"

# Check spending by category
expense-tracker list -c "Food"
expense-tracker list -c "Transport"
expense-tracker list -c "Entertainment"
```

### Budget Management
```bash
# Set monthly budgets
expense-tracker budget -m 1 -a 1000   # January
expense-tracker budget -m 2 -a 950    # February
expense-tracker budget -m 3 -a 1100   # March

# Check current month status
expense-tracker summary -m $(date +%m)
```

## 🎨 Sample Output

### Expense List
```
📋 All Expenses

+----+----------------------+----------+-------------+------------+
| ID | Description          | Amount   | Category    | Date       |
+----+----------------------+----------+-------------+------------+
| 3  | Movie tickets        | $24.00   | Entertainment| Dec 15, 2024|
| 2  | Lunch at cafe        | $15.50   | Food        | Dec 15, 2024|
| 1  | Bus ticket           | $2.75    | Transport   | Dec 15, 2024|
+----+----------------------+----------+-------------+------------+

Total: $42.25 | Count: 3
```

### Monthly Summary
```
📅 December 2024 Summary
══════════════════════════════════════════════════
Total Spent: $342.75
Number of Expenses: 18
Budget: $400.00
Remaining: $57.25

📊 Top Categories This Month:
  Food            $156.50 (8 expenses)
  Transport       $89.25  (6 expenses)
  Entertainment   $96.00  (4 expenses)
```

## 🔧 Configuration

### Environment Variables
- `NODE_ENV` - Set to 'development' for debug mode
- `EXPENSE_DATA_DIR` - Custom data directory (optional)

### Data Storage
- All data is stored in JSON format in the `data/` directory
- Automatic backups are created on each modification
- Data structure is human-readable and easily portable

## 🚦 Error Handling

The application includes comprehensive error handling:
- Input validation for all commands
- Graceful handling of file system errors
- Clear error messages with suggestions
- Safe data operations with rollback capabilities

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes and add tests
4. Commit: `git commit -m "Add feature-name"`
5. Push: `git push origin feature-name`
6. Submit a pull request

### Development Setup
```bash
# Clone the repository
git clone <your-repo-url>
cd expense-tracker

# Install dependencies
pnpm install

# Run in development mode
pnpm run dev

# Run tests (if available)
pnpm test
```

## 📄 License

MIT License - see LICENSE file for details

## 🙏 Acknowledgments

- Built with [Commander.js](https://github.com/tj/commander.js/) for CLI framework
- [Chalk](https://github.com/chalk/chalk) for colorful terminal output
- [Inquirer.js](https://github.com/SBoudrias/Inquirer.js/) for interactive prompts
- [date-fns](https://date-fns.org/) for date manipulation

## 📞 Support

If you encounter any issues or have questions:
1. Check the [Usage Examples](#-usage-examples) section
2. Run `expense-tracker help-examples` for quick reference
3. Open an issue on GitHub

---

**Happy expense tracking! 💰✨**