import { getAppConfig, getLastActivity } from '../utils/storage';
import { getUsersInManagedGroups } from '../utils/jiraApi';

/**
 * Returns the list of candidates for a given campaign or on demand.
 * A candidate is a user in a managed group whose last known activity
 * is older than the configured threshold (or has no recorded activity).
 *
 * @param {object} params
 * @param {string} [params.campaignId] - if provided, return stored campaign candidates
 */
export async function getCandidates(params = {}) {
  const config = await getAppConfig();
  if (!config) return { candidates: [], error: 'App not configured' };

  const { managedGroups = [], thresholdDays = 90, exclusions = [] } = config;
  const thresholdMs = thresholdDays * 24 * 60 * 60 * 1000;
  const cutoffDate = new Date(Date.now() - thresholdMs);

  const userMap = await getUsersInManagedGroups(managedGroups);
  const candidates = [];

  for (const [accountId, user] of userMap.entries()) {
    if (exclusions.includes(accountId)) continue;

    const activity = await getLastActivity(accountId);
    const lastSeen = activity?.lastSeen ? new Date(activity.lastSeen) : null;

    if (!lastSeen || lastSeen < cutoffDate) {
      candidates.push({
        accountId,
        displayName: user.displayName,
        groupIds: user.groupIds,
        lastSeen: lastSeen?.toISOString() ?? null,
        daysSinceActivity: lastSeen
          ? Math.floor((Date.now() - lastSeen.getTime()) / (24 * 60 * 60 * 1000))
          : null,
      });
    }
  }

  return { candidates, generatedAt: new Date().toISOString() };
}
