/** Shared learning links. Anyone can add one; only the person who added it can change it. */
const Resource = require('../models/Resource');
const { pick, asText, fail } = require('../utils/request');
const { same, canSeeCourseItem, visibleItemsFilter } = require('../utils/access');
const { saveFile, deleteFiles } = require('../utils/fileStore');

const FIELDS = ['title', 'description', 'url', 'type', 'category', 'subject', 'tags'];

const present = (resource, user) => ({ ...resource.toObject(), canManage: same(resource.createdBy, user) });

const loadOwn = async (req, res) => {
    const resource = await Resource.findById(req.params.id);
    if (!resource) return void fail(res, 404, 'Resource not found');
    if (!same(resource.createdBy, req.user)) return void fail(res, 403, 'You can only change resources you added');
    return resource;
};

const getResources = async (req, res, next) => {
    try {
        const filter = await visibleItemsFilter(req.user);
        const category = asText(req.query.category);
        const type = asText(req.query.type);
        if (category) filter.category = category;
        if (type) filter.type = type;
        const resources = await Resource.find(filter).sort({ createdAt: -1 });
        res.json({ success: true, count: resources.length, data: resources.map((r) => present(r, req.user)) });
    } catch (error) {
        next(error);
    }
};

const getResource = async (req, res, next) => {
    try {
        const resource = await Resource.findById(req.params.id);
        if (!resource || !(await canSeeCourseItem(req.user, resource))) return fail(res, 404, 'Resource not found');
        res.json({ success: true, data: present(resource, req.user) });
    } catch (error) {
        next(error);
    }
};

const createResource = async (req, res, next) => {
    try {
        const resource = await Resource.create({ ...pick(req.body, FIELDS), createdBy: req.user._id });
        res.status(201).json({ success: true, message: 'Resource created successfully', data: present(resource, req.user) });
    } catch (error) {
        next(error);
    }
};

const updateResource = async (req, res, next) => {
    try {
        const resource = await loadOwn(req, res);
        if (!resource) return;
        resource.set(pick(req.body, FIELDS));
        await resource.save();
        res.json({ success: true, message: 'Resource updated successfully', data: present(resource, req.user) });
    } catch (error) {
        next(error);
    }
};

const deleteResource = async (req, res, next) => {
    try {
        const resource = await loadOwn(req, res);
        if (!resource) return;
        await resource.deleteOne();
        await deleteFiles(resource.attachments.map((a) => a.url));
        res.json({ success: true, message: 'Resource deleted successfully', data: {} });
    } catch (error) {
        next(error);
    }
};

const uploadFile = async (req, res, next) => {
    try {
        const resource = await loadOwn(req, res);
        if (!resource) return;
        if (!req.file) return fail(res, 400, 'Please upload a file');
        const saved = await saveFile(req.file, { kind: 'resource', owner: req.user._id, parent: resource._id });
        resource.attachments.push(saved);
        await resource.save();
        res.json({ success: true, message: 'File uploaded successfully', data: { resource, uploadedFile: saved } });
    } catch (error) {
        next(error);
    }
};

module.exports = { getResources, getResource, createResource, updateResource, deleteResource, uploadFile };
