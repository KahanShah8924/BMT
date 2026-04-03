const Business = require('../models/Business');
const User = require('../models/User');
const Invoice = require('../models/Invoice');

// POST /api/business
// Creates a new business for the logged-in user and links it as their active business.
exports.createBusiness = async (req, res) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // For now we keep the create payload minimal and reuse required fields
    // with sensible fallbacks so it works with the existing Business schema.
    const {
      name,
      email,
      phone,
      gstNumber,
      businessType,
      industry,
      registrationDate,
      addressLine1,
      addressLine2,
      city,
      state,
      pincode,
      country,
      panNumber,
    } = req.body || {};

    if (!name) {
      return res.status(400).json({ message: 'Business name is required' });
    }

    // Basic, minimal fallbacks so we can create a valid Business with your existing schema.
    const businessEmail = email || user.email;
    const businessPhone = phone || user.businessPhone || 'NA';
    const nowStr = new Date().toISOString().slice(0, 10);

    const doc = await Business.create({
      name,
      email: businessEmail,
      phone: businessPhone,
      gstNumber: gstNumber || 'NA',
      businessType: businessType || 'OTHER',
      industry: industry || 'GENERAL',
      registrationDate: registrationDate || nowStr,
      panNumber: panNumber || 'NA',
      address: {
        addressLine1: addressLine1 || 'Address line 1',
        addressLine2: addressLine2 || '',
        city: city || 'City',
        state: state || 'State',
        pincode: pincode || '000000',
        country: country || 'India',
      },
    });

    // Link this business to the user as their active business.
    user.businessId = doc._id;
    user.businessName = name;
    await user.save();

    return res.status(201).json({ business: doc });
  } catch (error) {
    console.error('Error creating business:', error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET /api/business
exports.getBusinesses = async (req, res) => {
  try {
    const user = await User.findById(req.user.id || req.user._id || req.user.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!user.businessId) {
       return res.status(200).json({ businesses: [] });
    }

    const business = await Business.findById(user.businessId);
    if (!business) {
       return res.status(200).json({ businesses: [] });
    }

    // Attach owner name (from User model)
    const resultObj = {
       ...business.toObject(),
       ownerName: user.fullName
    };

    // OPTIONAL BACKEND ENHANCEMENT: Sum totalSales from all invoices for this business
    try {
      const invoices = await Invoice.find({ businessId: business._id, isDeleted: false });
      resultObj.totalSales = invoices.reduce((acc, inv) => acc + (inv.grandTotal || 0), 0);
    } catch (invErr) {
      console.warn("Failed to aggregate sum for totalSales", invErr);
      resultObj.totalSales = 0; // fallback cleanly
    }

    res.status(200).json({ businesses: [resultObj] });
  } catch (error) {
    console.error('Error fetching businesses:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET /api/business/:id/yearly-sales
exports.getYearlySales = async (req, res) => {
  try {
    const businessId = req.params.id;
    
    // Validate that the requester has access to this business
    const user = await User.findById(req.user.id || req.user._id || req.user.userId);
    if (!user || String(user.businessId) !== String(businessId)) {
        return res.status(403).json({ message: 'Not authorized to view sales for this business.' });
    }

    // Find all invoices properly linked to the business
    const invoices = await Invoice.find({ businessId, isDeleted: false });
    
    let salesByYear = {};

    invoices.forEach(inv => {
       const date = new Date(inv.invoiceDate);
       const month = date.getMonth() + 1; // 1-12
       const year = date.getFullYear();

       // Financial year calc assuming Indian FY (April 1 to March 31):
       let finYearStr;
       if (month >= 4) {
          finYearStr = `${year}-${year + 1}`;
       } else {
          finYearStr = `${year - 1}-${year}`;
       }

       if (!salesByYear[finYearStr]) {
          salesByYear[finYearStr] = 0;
       }
       salesByYear[finYearStr] += inv.grandTotal || 0;
    });

    const result = Object.keys(salesByYear).map(fy => ({
       financialYear: fy,
       totalSales: salesByYear[fy]
    })).sort((a,b) => a.financialYear.localeCompare(b.financialYear));

    res.status(200).json(result);
  } catch (error) {
    console.error('Error fetching yearly sales:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
