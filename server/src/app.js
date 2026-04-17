const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./routes/authRoutes');
const invoiceRoutes = require('./routes/invoiceRoutes');
const ledgerRoutes = require('./routes/ledgerRoutes');
const businessRoutes = require('./routes/businessRoutes');
const purchaseOrderRoutes = require('./routes/purchaseOrderRoutes');
const purchaseBillRoutes = require('./routes/purchaseBillRoutes');
const salesInvoiceRoutes = require('./routes/salesInvoiceRoutes');
const bankTransactionRoutes = require('./routes/bankTransactionRoutes');
const expenseRoutes = require('./routes/expenseRoutes');
const inventoryRoutes = require('./routes/inventory.routes');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', require('./routes/userRoutes'));
app.use('/api/invoices', invoiceRoutes);
app.use('/api/ledgers', ledgerRoutes);
app.use('/api/business', businessRoutes);
app.use('/api/purchase-orders', purchaseOrderRoutes);
app.use('/api/purchase-bills', purchaseBillRoutes);
app.use('/api/sales-invoices', salesInvoiceRoutes);
app.use('/api/bank-transactions', bankTransactionRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/inventory', inventoryRoutes);

app.get('/', (req, res) => {
  res.send('BMT Server is running');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
