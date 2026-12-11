const express = require('express');
const mongoose = require('mongoose');
const Tenant = require('../models/Tenant');

const router = express.Router();

const DEFAULT_BRANDING = {
  primaryColor: '#2563eb',
  secondaryColor: '#0f172a',
  logoUrl: '',
  appName: 'TenantOS'
};

function extractSubdomainFromHost(hostHeader = '') {
  const host = String(hostHeader).split(':')[0].trim().toLowerCase();
  if (!host || host === 'localhost' || /^\d+\.\d+\.\d+\.\d+$/.test(host)) {
    return null;
  }

  const baseDomain = (process.env.BASE_DOMAIN || '').trim().toLowerCase();
  if (baseDomain && host.endsWith(`.${baseDomain}`)) {
    const sub = host.slice(0, -(baseDomain.length + 1));
    return sub && sub !== 'www' ? sub : null;
  }

  const parts = host.split('.');
  if (parts.length >= 2 && parts[parts.length - 1] === 'localhost') {
    const sub = parts.slice(0, -1).join('.');
    return sub && sub !== 'www' ? sub : null;
  }

  if (parts.length >= 3 && parts[0] !== 'www') {
    return parts[0];
  }

  return null;
}

function formatBrandingResponse(tenant) {
  const rawBranding =
    tenant.branding && typeof tenant.branding.toObject === 'function'
      ? tenant.branding.toObject()
      : tenant.branding || {};

  return {
    tenantId: String(tenant._id),
    subdomain: tenant.subdomain,
    name: tenant.name,
    branding: {
      primaryColor: rawBranding.primaryColor || DEFAULT_BRANDING.primaryColor,
      secondaryColor: rawBranding.secondaryColor || DEFAULT_BRANDING.secondaryColor,
      logoUrl: rawBranding.logoUrl ?? DEFAULT_BRANDING.logoUrl,
      appName: rawBranding.appName || DEFAULT_BRANDING.appName
    }
  };
}

async function getTenantBrandingHandler(req, res) {
  try {
    if (req.tenant) {
      return res.status(200).json(formatBrandingResponse(req.tenant));
    }

    const queryTenantId =
      typeof req.query?.tenantId === 'string' ? req.query.tenantId.trim() : '';
    const querySubdomain =
      typeof req.query?.subdomain === 'string'
        ? req.query.subdomain.trim().toLowerCase()
        : '';
    const hostSubdomain = extractSubdomainFromHost(req.headers.host);
    const resolvedSubdomain = querySubdomain || hostSubdomain;

    let tenant = null;

    if (queryTenantId) {
      if (!mongoose.Types.ObjectId.isValid(queryTenantId)) {
        return res.status(400).json({ message: 'Invalid tenantId' });
      }
      tenant = await Tenant.findById(queryTenantId);
    } else if (resolvedSubdomain) {
      tenant = await Tenant.findOne({ subdomain: resolvedSubdomain });
    } else {
      return res.status(400).json({
        message: 'Tenant subdomain or tenantId is required'
      });
    }

    if (!tenant) {
      return res.status(404).json({ message: 'Tenant not found' });
    }

    return res.status(200).json(formatBrandingResponse(tenant));
  } catch (err) {
    console.error('Get tenant branding error:', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

router.get('/branding', getTenantBrandingHandler);

module.exports = router;
module.exports.tenantRouter = router;
module.exports.getTenantBrandingHandler = getTenantBrandingHandler;
module.exports.DEFAULT_BRANDING = DEFAULT_BRANDING;
