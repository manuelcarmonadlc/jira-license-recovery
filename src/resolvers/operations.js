import { removeUserFromGroup, addUserToGroup } from '../utils/jiraApi';
import { saveOperation, getOperation } from '../utils/storage';
import { log } from '../utils/logger';

/**
 * Executes a deprovision operation for one or more users.
 * For each user, removes them from all their managed groups and saves
 * a snapshot of exactly which groups were removed (for restore).
 *
 * @param {object} params
 * @param {Array<{ accountId: string, groupIds: string[] }>} params.accountIds
 * @param {string} [params.campaignId]
 * @param {string} params.actorAccountId - accountId of the admin executing the action
 */
export async function executeDeprovision({ accountIds, campaignId, actorAccountId }) {
  const results = [];

  for (const { accountId, groupIds } of accountIds) {
    const operationId = `deprovision-${accountId}-${Date.now()}`;
    const removedGroups = [];
    const errors = [];

    for (const groupId of groupIds) {
      try {
        await removeUserFromGroup(groupId, accountId);
        removedGroups.push(groupId);
      } catch (err) {
        errors.push({ groupId, error: err.message });
        log.error('executeDeprovision: failed to remove from group', {
          accountId,
          groupId,
          error: err.message,
        });
      }
    }

    const operation = {
      id: operationId,
      type: 'deprovision',
      accountId,
      campaignId: campaignId ?? null,
      removedGroups,
      errors,
      status: errors.length === 0 ? 'completed' : 'partial',
      executedAt: new Date().toISOString(),
      actorAccountId,
    };

    await saveOperation(operation);
    results.push(operation);

    if (errors.length > 0) {
      log.warn('executeDeprovision: partial completion', { operationId, errors });
    }
  }

  return { results };
}

/**
 * Restores access for a user by re-adding them to the exact groups
 * recorded in the original deprovision operation.
 *
 * @param {object} params
 * @param {string} params.operationId - ID of the original deprovision operation
 * @param {string} params.actorAccountId
 */
export async function executeRestore({ operationId, actorAccountId }) {
  const original = await getOperation(operationId);
  if (!original) throw new Error(`Operation not found: ${operationId}`);
  if (original.type !== 'deprovision') throw new Error('Can only restore a deprovision operation');

  const { accountId, removedGroups } = original;
  const restoredGroups = [];
  const errors = [];

  for (const groupId of removedGroups) {
    try {
      await addUserToGroup(groupId, accountId);
      restoredGroups.push(groupId);
    } catch (err) {
      errors.push({ groupId, error: err.message });
      log.error('executeRestore: failed to add back to group', {
        accountId,
        groupId,
        error: err.message,
      });
    }
  }

  const restoreOperation = {
    id: `restore-${operationId}-${Date.now()}`,
    type: 'restore',
    accountId,
    originalOperationId: operationId,
    restoredGroups,
    errors,
    status: errors.length === 0 ? 'completed' : 'partial',
    executedAt: new Date().toISOString(),
    actorAccountId,
  };

  await saveOperation(restoreOperation);
  return restoreOperation;
}
