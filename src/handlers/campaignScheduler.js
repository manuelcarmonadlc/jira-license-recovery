import { log } from '../utils/logger';
import { getAppConfig, saveCampaign } from '../utils/storage';
import { getUsersInManagedGroups } from '../utils/jiraApi';

/**
 * Runs on a weekly schedule (configured in manifest.yml).
 * Generates a new campaign by comparing managed-group members against
 * the activity ledger and applying the configured inactivity threshold.
 *
 * Does NOT execute any deprovisioning. Output is a list of candidates
 * for human review.
 */
export async function campaignScheduler() {
  try {
    log.info('campaignScheduler: starting campaign generation');

    const config = await getAppConfig();
    if (!config || !config.managedGroups || config.managedGroups.length === 0) {
      log.warn('campaignScheduler: no managed groups configured — skipping');
      return;
    }

    const candidates = await buildCandidateList(config);
    const campaignId = `campaign-${Date.now()}`;

    await saveCampaign({
      id: campaignId,
      generatedAt: new Date().toISOString(),
      thresholdDays: config.thresholdDays,
      managedGroups: config.managedGroups,
      candidates,
      status: 'pending_review',
    });

    log.info('campaignScheduler: campaign saved', {
      campaignId,
      candidateCount: candidates.length,
    });
  } catch (err) {
    log.error('campaignScheduler: error generating campaign', { error: err.message });
  }
}

/**
 * Identifies users in managed groups who have not been seen in the ledger
 * within the configured threshold period.
 */
async function buildCandidateList(config) {
  // TODO: implement candidate detection
  // 1. For each managedGroup, fetch members via GET /rest/api/3/group/member
  // 2. For each member, check activity ledger (getLastActivity)
  // 3. If lastSeen is null or older than thresholdDays → candidate
  // 4. Filter out excluded accountIds from config.exclusions
  return [];
}
