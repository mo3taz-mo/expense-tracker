export class Expense {
    constructor(id, description, amount, category = 'General', date = new Date()) {
      this.id = id;
      this.description = description;
      this.amount = parseFloat(amount);
      this.category = category;
      this.date = date instanceof Date ? date : new Date(date);
      this.createdAt = new Date();
    }
  
    // Convert to JSON-serializable object
    toJSON() {
      return {
        id: this.id,
        description: this.description,
        amount: this.amount,
        category: this.category,
        date: this.date.toISOString(),
        createdAt: this.createdAt.toISOString()
      };
    }
  
    // Create Expense from JSON object
    static fromJSON(data) {
      const expense = new Expense(
        data.id,
        data.description,
        data.amount,
        data.category,
        new Date(data.date)
      );
      expense.createdAt = new Date(data.createdAt);
      return expense;
    }
  
    // Validate expense data
    static validate(description, amount, category) {
      const errors = [];
  
      if (!description || description.trim().length === 0) {
        errors.push('Description is required');
      }
  
      if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
        errors.push('Amount must be a positive number');
      }
  
      if (category && typeof category !== 'string') {
        errors.push('Category must be a string');
      }
  
      return errors;
    }
  
    // Format expense for display
    toString() {
      return `ID: ${this.id} | ${this.description} | $${this.amount.toFixed(2)} | ${this.category} | ${this.date.toLocaleDateString()}`;
    }
  }