const mongoose = require('mongoose');
const { Resource, RESOURCE_CATEGORIES } = require('../models/Resource');

/**
 * Escapes special regex characters from search input to prevent ReDoS or query errors.
 */
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Picks and trims only allowed resource fields to prevent unexpected field injection.
 */
function sanitizeResourceInput(body = {}) {
  const cleanString = (val) => (typeof val === 'string' ? val.trim() : '');

  return {
    title: cleanString(body.title),
    category: cleanString(body.category),
    description: cleanString(body.description),
    contactNumber: cleanString(body.contactNumber),
    websiteLink: cleanString(body.websiteLink),
  };
}

/**
 * GET /api/resources
 * Public endpoint supporting optional ?category= and ?search= query parameters.
 */
async function getAllResources(req, res, next) {
  try {
    const filter = {};
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

    if (category && category !== 'All') {
      if (!RESOURCE_CATEGORIES.includes(category)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid category filter provided.',
        });
      }
      filter.category = category;
    }

    if (search) {
      const safePattern = new RegExp(escapeRegex(search.slice(0, 120)), 'i');
      filter.$or = [{ title: safePattern }, { description: safePattern }];
    }

    const resources = await Resource.find(filter).sort({ dateAdded: -1 });

    return res.status(200).json({
      success: true,
      count: resources.length,
      data: resources,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/resources/:id
 * Public endpoint returning a single verified resource by MongoDB ObjectId.
 */
async function getResourceById(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid resource identifier.',
      });
    }

    const resource = await Resource.findById(id);

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found.',
      });
    }

    return res.status(200).json({
      success: true,
      data: resource,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/resources
 * Admin-protected endpoint to publish a new verified resource.
 */
async function createResource(req, res, next) {
  try {
    const sanitized = sanitizeResourceInput(req.body);
    const created = await Resource.create(sanitized);

    return res.status(201).json({
      success: true,
      message: 'Resource created successfully.',
      data: created,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PUT /api/resources/:id
 * Admin-protected endpoint to update an existing resource with full schema validation.
 */
async function updateResource(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid resource identifier.',
      });
    }

    const sanitized = sanitizeResourceInput(req.body);

    const updated = await Resource.findByIdAndUpdate(id, sanitized, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Resource updated successfully.',
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * DELETE /api/resources/:id
 * Admin-protected endpoint to remove a resource.
 */
async function deleteResource(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid resource identifier.',
      });
    }

    const deleted = await Resource.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Resource deleted successfully.',
      data: { id: deleted._id },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getAllResources,
  getResourceById,
  createResource,
  updateResource,
  deleteResource,
};
