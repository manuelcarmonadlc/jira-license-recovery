import { getAppConfig, saveAppConfig } from '../utils/storage';

/**
 * Returns the current app configuration.
 * Returns null if the app has not been configured yet.
 */
export async function getConfig() {
  return getAppConfig();
}

/**
 * Persists the app configuration.
 *
 * @param {object} config
 * @param {string[]} config.managedGroups   - groupIds under app management
 * @param {string[]} config.exclusions      - accountIds permanently excluded from campaigns
 * @param {number}   config.thresholdDays   - inactivity threshold in days (default: 90)
 * @param {string}   config.campaignFreq    - campaign frequency: 'week' | 'month' (informational)
 */
export async function saveConfig(config) {
  const validated = {
    managedGroups: config.managedGroups ?? [],
    exclusions: config.exclusions ?? [],
    thresholdDays: config.thresholdDays ?? 90,
    campaignFreq: config.campaignFreq ?? 'week',
    updatedAt: new Date().toISOString(),
  };
  await saveAppConfig(validated);
  return validated;
}
