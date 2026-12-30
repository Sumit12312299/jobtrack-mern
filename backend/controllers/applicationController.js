const mongoose = require('mongoose');
const Application = require('../models/Application');
const { STATUS_VALUES } = Application;

// @desc    Get all applications for logged-in user (supports search & status filter)
// @route   GET /api/applications
// @access  Private
const getApplications = async (req, res) => {
  try {
    const { search, status, sort = 'newest' } = req.query;
    const query = { user: req.user._id };

    if (status && status !== 'All' && STATUS_VALUES.includes(status)) {
      query.status = status;
    }

    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      query.$or = [{ company: regex }, { role: regex }, { location: regex }];
    }

    const sortOptions = {
      newest: { appliedDate: -1, createdAt: -1 },
      oldest: { appliedDate: 1, createdAt: 1 },
      company: { company: 1 },
    };

    const applications = await Application.find(query).sort(
      sortOptions[sort] || sortOptions.newest
    );

    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch applications' });
  }
};

// @desc    Get application statistics for dashboard
// @route   GET /api/applications/stats
// @access  Private
const getApplicationStats = async (req, res) => {
  try {
    const aggregated = await Application.aggregate([
      { $match: { user: req.user._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const stats = {
      total: 0,
      Applied: 0,
      Interview: 0,
      Selected: 0,
      Rejected: 0,
    };

    for (const item of aggregated) {
      if (Object.prototype.hasOwnProperty.call(stats, item._id)) {
        stats[item._id] = item.count;
      }
      stats.total += item.count;
    }

    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch application statistics' });
  }
};

// @desc    Get single application by ID
// @route   GET /api/applications/:id
// @access  Private
const getApplicationById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid application ID' });
    }

    const application = await Application.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    res.json(application);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch application' });
  }
};

// @desc    Create a new job application
// @route   POST /api/applications
// @access  Private
const createApplication = async (req, res) => {
  try {
    const { company, role, salary, location, status, appliedDate, jobUrl, notes } = req.body;

    if (!company || !role) {
      return res.status(400).json({ message: 'Company and role are required' });
    }

    const application = await Application.create({
      user: req.user._id,
      company: company.trim(),
      role: role.trim(),
      salary: salary ? salary.trim() : '',
      location: location ? location.trim() : '',
      status: status || 'Applied',
      appliedDate: appliedDate ? new Date(appliedDate) : new Date(),
      jobUrl: jobUrl ? jobUrl.trim() : '',
      notes: notes ? notes.trim() : '',
    });

    res.status(201).json(application);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: 'Failed to create application' });
  }
};

// @desc    Update an existing application
// @route   PUT /api/applications/:id
// @access  Private
const updateApplication = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid application ID' });
    }

    const application = await Application.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    const allowedFields = [
      'company',
      'role',
      'salary',
      'location',
      'status',
      'appliedDate',
      'jobUrl',
      'notes',
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        application[field] =
          field === 'appliedDate'
            ? new Date(req.body[field])
            : typeof req.body[field] === 'string'
              ? req.body[field].trim()
              : req.body[field];
      }
    }

    const updated = await application.save();
    res.json(updated);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: 'Failed to update application' });
  }
};

// @desc    Delete an application
// @route   DELETE /api/applications/:id
// @access  Private
const deleteApplication = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid application ID' });
    }

    const application = await Application.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    res.json({ message: 'Application deleted successfully', id });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete application' });
  }
};

module.exports = {
  getApplications,
  getApplicationStats,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication,
};

