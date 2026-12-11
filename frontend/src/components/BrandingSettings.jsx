import React, { useEffect, useState } from 'react';
import { useBranding } from '../theme/brandingTheme';
import {
  SettingsWrapper,
  SettingsHeader,
  SettingsGrid,
  FormGroup,
  ColorRow,
  SaveButton,
  PreviewBox,
  StatusBanner,
} from '../styles/BrandingSettingsStyles';

const HEX_RE = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;

export default function BrandingSettings() {
  const { branding, refreshBranding } = useBranding();

  const [form, setForm] = useState({
    appName: branding.appName || '',
    logoUrl: branding.logoUrl || '',
    primaryColor: branding.primaryColor || '#2563EB',
    secondaryColor: branding.secondaryColor || '#0F172A',
  });
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    setForm({
      appName: branding.appName || '',
      logoUrl: branding.logoUrl || '',
      primaryColor: branding.primaryColor || '#2563EB',
      secondaryColor: branding.secondaryColor || '#0F172A',
    });
  }, [branding]);

  const handleFieldChange = (field) => (e) => {
    const value = e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);

    if (!HEX_RE.test(form.primaryColor.trim()) || !HEX_RE.test(form.secondaryColor.trim())) {
      setStatus({ error: true, message: 'Primary and secondary colors must be valid hex codes (such as #2563EB).' });
      return;
    }

    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/tenant/branding', {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          appName: form.appName.trim(),
          logoUrl: form.logoUrl.trim(),
          primaryColor: form.primaryColor.trim(),
          secondaryColor: form.secondaryColor.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || `Failed to save branding (${res.status})`);
      }

      await refreshBranding();
      setStatus({ error: false, message: 'Tenant branding updated.' });
    } catch (err) {
      setStatus({
        error: true,
        message: err instanceof Error ? err.message : 'Error updating branding',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <SettingsWrapper>
      <SettingsHeader>
        <h2>Tenant Branding</h2>
        <p>Customize your workspace name, logo URL, and theme colors.</p>
      </SettingsHeader>

      {status && <StatusBanner $error={status.error}>{status.message}</StatusBanner>}

      <SettingsGrid>
        <form onSubmit={handleSubmit}>
          <FormGroup>
            <label htmlFor="appName">Application Name</label>
            <input
              id="appName"
              type="text"
              value={form.appName}
              onChange={handleFieldChange('appName')}
              placeholder="TenantOS"
              required
            />
          </FormGroup>

          <FormGroup>
            <label htmlFor="logoUrl">Logo URL</label>
            <input
              id="logoUrl"
              type="url"
              value={form.logoUrl}
              onChange={handleFieldChange('logoUrl')}
              placeholder="https://example.com/logo.png"
            />
          </FormGroup>

          <FormGroup>
            <label htmlFor="primaryColor">Primary Color</label>
            <ColorRow>
              <input
                type="color"
                aria-label="Primary color picker"
                value={HEX_RE.test(form.primaryColor) ? form.primaryColor : '#2563EB'}
                onChange={handleFieldChange('primaryColor')}
              />
              <input
                id="primaryColor"
                type="text"
                value={form.primaryColor}
                onChange={handleFieldChange('primaryColor')}
              />
            </ColorRow>
          </FormGroup>

          <FormGroup>
            <label htmlFor="secondaryColor">Secondary Color</label>
            <ColorRow>
              <input
                type="color"
                aria-label="Secondary color picker"
                value={HEX_RE.test(form.secondaryColor) ? form.secondaryColor : '#0F172A'}
                onChange={handleFieldChange('secondaryColor')}
              />
              <input
                id="secondaryColor"
                type="text"
                value={form.secondaryColor}
                onChange={handleFieldChange('secondaryColor')}
              />
            </ColorRow>
          </FormGroup>

          <SaveButton type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save Branding'}
          </SaveButton>
        </form>

        <PreviewBox>
          <strong>Live Preview</strong>
          {form.logoUrl && (
            <img
              src={form.logoUrl}
              alt="Branding preview logo"
              style={{ maxHeight: '40px', objectFit: 'contain' }}
            />
          )}
          <div style={{ color: form.secondaryColor || '#0F172A', fontWeight: 700 }}>
            {form.appName || 'TenantOS'}
          </div>
          <button
            type="button"
            style={{
              backgroundColor: form.primaryColor || '#2563EB',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '6px',
              padding: '8px 12px',
              fontWeight: 600,
            }}
          >
            Sample Action
          </button>
        </PreviewBox>
      </SettingsGrid>
    </SettingsWrapper>
  );
}
