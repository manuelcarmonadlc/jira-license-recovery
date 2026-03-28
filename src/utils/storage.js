import { kvs } from '@forge/kvs';

/**
 * Forge KVS wrappers.
 * Key conventions:
 *   config                   → app configuration (single record)
 *   activity:{accountId}     → last activity record for a user
 *   campaign:{campaignId}    → campaign record
 *   operation:{operationId}  → baja/restauración operation record
 *
 * KVS limit: 32 KB per key. For ledgers with many users, paginate
 * or shard by accountId prefix if needed.
 */

// --- Configuration ---

export async function getAppConfig() {
  return kvs.get('config');
}

export async function saveAppConfig(config) {
  return kvs.set('config', config);
}

// --- Activity ledger ---

export async function updateUserActivity(accountId, activityData) {
  return kvs.set(`activity:${accountId}`, activityData);
}

export async function getLastActivity(accountId) {
  return kvs.get(`activity:${accountId}`);
}

// --- Campaigns ---

export async function saveCampaign(campaign) {
  return kvs.set(`campaign:${campaign.id}`, campaign);
}

export async function getCampaign(campaignId) {
  return kvs.get(`campaign:${campaignId}`);
}

export async function updateCampaignStatus(campaignId, status) {
  const campaign = await getCampaign(campaignId);
  if (!campaign) throw new Error(`Campaign not found: ${campaignId}`);
  return kvs.set(`campaign:${campaignId}`, { ...campaign, status });
}

// --- Operations (baja / restauración) ---

export async function saveOperation(operation) {
  return kvs.set(`operation:${operation.id}`, operation);
}

export async function getOperation(operationId) {
  return kvs.get(`operation:${operationId}`);
}
