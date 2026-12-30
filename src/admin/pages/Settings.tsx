import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Save, ShieldAlert } from 'lucide-react';
import { ADMIN_CONFIG } from '../../config/admin.config';
import './Settings.css';

interface SettingsProps {
  onNotify: (message: string) => void;
}

interface AdminPreferences {
  commissionPercent: number;
  deliverySlaMinutes: number;
  notifyNewOrders: boolean;
  notifyComplaints: boolean;
}

const SETTINGS_STORAGE_KEY = 'foodie_admin_settings';

const DEFAULT_SETTINGS: AdminPreferences = {
  commissionPercent: 18,
  deliverySlaMinutes: 30,
  notifyNewOrders: true,
  notifyComplaints: true,
};

function loadSettings(): AdminPreferences {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AdminPreferences>;
    return {
      commissionPercent:
        typeof parsed.commissionPercent === 'number'
          ? parsed.commissionPercent
          : 18,
      deliverySlaMinutes:
        typeof parsed.deliverySlaMinutes === 'number'
          ? parsed.deliverySlaMinutes
          : 30,
      notifyNewOrders:
        typeof parsed.notifyNewOrders === 'boolean'
          ? parsed.notifyNewOrders
          : true,
      notifyComplaints:
        typeof parsed.notifyComplaints === 'boolean'
          ? parsed.notifyComplaints
          : true,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function Settings({ onNotify }: SettingsProps) {
  const [settings, setSettings] = useState<AdminPreferences>(loadSettings);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage errors
    }
  }, [settings]);

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onNotify('Admin preferences saved locally.');
  };

  return (
    <div className="admin-settings">
      <section className="admin-panel">
        <div className="admin-panel__head">
          <div>
            <h2>Platform Configuration</h2>
            <p>Demo preferences saved in this browser&apos;s localStorage.</p>
          </div>
        </div>

        <form className="settings-form" onSubmit={handleSave}>
          <div className="admin-form-row-2">
            <div className="admin-form-field">
              <label htmlFor="set-commission">Platform Commission (%)</label>
              <input
                id="set-commission"
                type="number"
                min={0}
                max={50}
                value={settings.commissionPercent}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    commissionPercent: Number(e.target.value) || 0,
                  })
                }
              />
            </div>

            <div className="admin-form-field">
              <label htmlFor="set-sla">Target Delivery SLA (minutes)</label>
              <input
                id="set-sla"
                type="number"
                min={10}
                max={120}
                value={settings.deliverySlaMinutes}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    deliverySlaMinutes: Number(e.target.value) || 30,
                  })
                }
              />
            </div>
          </div>

          <div className="settings-toggles">
            <label className="admin-checkbox-row">
              <input
                type="checkbox"
                checked={settings.notifyNewOrders}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    notifyNewOrders: e.target.checked,
                  })
                }
              />
              <span>Enable new order alert preferences</span>
            </label>

            <label className="admin-checkbox-row">
              <input
                type="checkbox"
                checked={settings.notifyComplaints}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    notifyComplaints: e.target.checked,
                  })
                }
              />
              <span>Enable complaint &amp; negative review alert preferences</span>
            </label>
          </div>

          <div>
            <button type="submit" className="btn btn-primary">
              <Save size={15} /> Save Settings
            </button>
          </div>
        </form>
      </section>

      <section className="admin-panel">
        <div className="admin-panel__head">
          <div>
            <h2>Configured Admin Emails</h2>
            <p>
              Loaded via <code>VITE_ADMIN_EMAILS</code> in <code>.env</code>{' '}
              (multi-admin ready).
            </p>
          </div>
        </div>

        <ul className="admin-email-list">
          {ADMIN_CONFIG.configuredAdminEmails.map((email) => (
            <li key={email}>
              <code>{email}</code>
              <span className="role-badge role-badge--admin">ADMIN</span>
            </li>
          ))}
        </ul>

        <div className="settings-security-note">
          <ShieldAlert size={16} aria-hidden="true" />
          <span>
            Frontend role guards and <code>VITE_ADMIN_EMAILS</code> are for
            navigation and demo configuration only. Production deployments must
            enforce authentication and admin permissions on the backend server.
          </span>
        </div>
      </section>
    </div>
  );
}
