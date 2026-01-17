/**
 * Resource Controller
 * Handles operations for online learning resources (videos, links, etc.)
 */

const Resource = require('../models/Resource');

/**
 * @desc    Get all resources
 * @route   GET /api/resources
 * @access  Private
 */
const getResources = async (req, res, next) => {
    try {
        // Optional query filters
        const { category, type } = req.query;
        const filter = {};
        
        if (category) filter.category = category;
        if (type) filter.type = type;

        const resources = await Resource.find(filter)
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: resources.length,
            data: resources
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Get single resource by ID
 * @route   GET /api/resources/:id
 * @access  Private
 */
const getResource = async (req, res, next) => {
    try {
        const resource = await Resource.findById(req.params.id);

        if (!resource) {
            return res.status(404).json({
                success: false,
                message: 'Resource not found'
            });
        }

        res.status(200).json({
            success: true,
            data: resource
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Create a new resource
 * @route   POST /api/resources
 * @access  Private (Admin only)
 */
const createResource = async (req, res, next) => {
    try {
        req.body.createdBy = req.user.id;

        const resource = await Resource.create(req.body);

        res.status(201).json({
            success: true,
            message: 'Resource created successfully',
            data: resource
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Update a resource
 * @route   PUT /api/resources/:id
 * @access  Private (Admin only)
 */
const updateResource = async (req, res, next) => {
    try {
        let resource = await Resource.findById(req.params.id);

        if (!resource) {
            return res.status(404).json({
                success: false,
                message: 'Resource not found'
            });
        }

        resource = await Resource.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            message: 'Resource updated successfully',
            data: resource
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Delete a resource
 * @route   DELETE /api/resources/:id
 * @access  Private (Admin only)
 */
const deleteResource = async (req, res, next) => {
    try {
        const resource = await Resource.findById(req.params.id);

        if (!resource) {
            return res.status(404).json({
                success: false,
                message: 'Resource not found'
            });
        }

        await resource.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Resource deleted successfully',
            data: {}
        });

    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Upload file to resource
 * @route   POST /api/resources/:id/upload
 * @access  Private
 */
const uploadFile = async (req, res, next) => {
    try {
        const resource = await Resource.findById(req.params.id);

        if (!resource) {
            return res.status(404).json({
                success: false,
                message: 'Resource not found'
            });
        }

        // Check if resource belongs to user
        if (resource.createdBy.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to upload to this resource'
            });
        }

        // Check if file was uploaded
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Please upload a file'
            });
        }

        // Create attachment object
        const relativePath = req.file.path.replace(/\\/g, '/');
        const attachment = {
            filename: req.file.originalname,
            url: '/' + relativePath
        };

        // Add attachment to resource
        resource.attachments.push(attachment);
        await resource.save();

        res.status(200).json({
            success: true,
            message: 'File uploaded successfully',
            data: {
                resource: resource,
                uploadedFile: {
                    filename: req.file.originalname,
                    size: req.file.size,
                    path: '/' + relativePath
                }
            }
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getResources,
    getResource,
    createResource,
    updateResource,
    deleteResource,
    uploadFile
};
