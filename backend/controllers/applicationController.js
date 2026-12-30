const mongoose = require('mongoose');
const Application = require('../models/Application');
const { STATUS_VALUES } = Application;

const URL_REGEX = /^https?:\/\/.+/i;

const parseValidDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

// @desc    Get all applications for logged-in user (supports search, status filter & sort)
// @route   GET /api/applications
// @access  Private
const getApplications = async (req, res) => {
  try {
    const { search, status, sort = 'newest' } = req.query;
    const query = { user: req.user._id };

    if (status && status !== 'All') {
      if (!STATUS_VALUES.includes(status)) {
        return res.status(400).json({
          message: `Invalid status filter. Allowed: ${STATUS_VALUES.join(', ')}`,
        });
      }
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

    const cleanCompany = typeof company === 'string' ? company.trim() : '';
    const cleanRole = typeof role === 'string' ? role.trim() : '';

    if (!cleanCompany || !cleanRole) {
      return res.status(400).json({ message: 'Company and role are required' });
    }

    const cleanStatus = status || 'Applied';
    if (!STATUS_VALUES.includes(cleanStatus)) {
      return res.status(400).json({
        message: `Status must be one of: ${STATUS_VALUES.join(', ')}`,
      });
    }

    const cleanDate = appliedDate ? parseValidDate(appliedDate) : new Date();
    if (!cleanDate) {
      return res.status(400).json({ message: 'Please provide a valid appliedDate' });
    }

    const cleanJobUrl = typeof jobUrl === 'string' ? jobUrl.trim() : '';
    if (cleanJobUrl && !URL_REGEX.test(cleanJobUrl)) {
      return res.status(400).json({
        message: 'Job Posting URL must start with http:// or https://',
      });
    }

    const application = await Application.create({
      user: req.user._id,
      company: cleanCompany,
      role: cleanRole,
      salary: typeof salary === 'string' ? salary.trim() : '',
      location: typeof location === 'string' ? location.trim() : '',
      status: cleanStatus,
      appliedDate: cleanDate,
      jobUrl: cleanJobUrl,
      notes: typeof notes === 'string' ? notes.trim() : '',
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

    if (req.body.company !== undefined) {
      const cleanCompany = typeof req.body.company === 'string' ? req.body.company.trim() : '';
      if (!cleanCompany) {
        return res.status(400).json({ message: 'Company name cannot be empty' });
      }
      application.company = cleanCompany;
    }

    if (req.body.role !== undefined) {
      const cleanRole = typeof req.body.role === 'string' ? req.body.role.trim() : '';
      if (!cleanRole) {
        return res.status(400).json({ message: 'Job role cannot be empty' });
      }
      application.role = cleanRole;
    }

    if (req.body.status !== undefined) {
      if (!STATUS_VALUES.includes(req.body.status)) {
        return res.status(400).json({
          message: `Status must be one of: ${STATUS_VALUES.join(', ')}`,
        });
      }
      application.status = req.body.status;
    }

    if (req.body.appliedDate !== undefined) {
      const cleanDate = parseValidDate(req.body.appliedDate);
      if (!cleanDate) {
        return res.status(400).json({ message: 'Please provide a valid appliedDate' });
      }
      application.appliedDate = cleanDate;
    }

    if (req.body.jobUrl !== undefined) {
      const cleanJobUrl = typeof req.body.jobUrl === 'string' ? req.body.jobUrl.trim() : '';
      if (cleanJobUrl && !URL_REGEX.test(cleanJobUrl)) {
        return res.status(400).json({
          message: 'Job Posting URL must start with http:// or https://',
        });
      }
      application.jobUrl = cleanJobUrl;
    }

    for (const field of ['salary', 'location', 'notes']) {
      if (req.body[field] !== undefined) {
        application[field] =
          typeof req.body[field] === 'string' ? req.body[field].trim() : '';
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
