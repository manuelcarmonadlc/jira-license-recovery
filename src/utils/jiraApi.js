import { requestJira } from '@forge/api';

/**
 * Wraps requestJira calls with consistent error handling.
 * All functions throw on non-2xx responses.
 */

/**
 * Fetches all Jira groups using accessType=user.
 * Note: accessType=licensed is rejected on Free-plan tenants.
 * @returns {Array} list of group objects { groupId, name }
 */
export async function getJiraGroups() {
  const response = await requestJira('/rest/api/3/group/bulk?accessType=user&maxResults=50');
  await assertOk(response, 'getJiraGroups');
  const data = await response.json();
  return data.values ?? [];
}

/**
 * Fetches members of a group.
 * Requires scope: read:group:jira AND read:avatar:jira.
 * @param {string} groupId
 * @returns {Array} list of user objects { accountId, displayName, ... }
 */
export async function getGroupMembers(groupId) {
  const response = await requestJira(
    `/rest/api/3/group/member?groupId=${encodeURIComponent(groupId)}&maxResults=50`
  );
  await assertOk(response, 'getGroupMembers');
  const data = await response.json();
  return data.values ?? [];
}

/**
 * Returns all unique members across all managed groups.
 * @param {string[]} groupIds
 * @returns {Map<string, { accountId, displayName, groupIds[] }>}
 */
export async function getUsersInManagedGroups(groupIds) {
  const userMap = new Map();
  for (const groupId of groupIds) {
    const members = await getGroupMembers(groupId);
    for (const member of members) {
      if (!userMap.has(member.accountId)) {
        userMap.set(member.accountId, { ...member, groupIds: [] });
      }
      userMap.get(member.accountId).groupIds.push(groupId);
    }
  }
  return userMap;
}

/**
 * Removes a user from a group.
 * @param {string} groupId
 * @param {string} accountId
 */
export async function removeUserFromGroup(groupId, accountId) {
  const response = await requestJira(
    `/rest/api/3/group/user?groupId=${encodeURIComponent(groupId)}&accountId=${encodeURIComponent(accountId)}`,
    { method: 'DELETE' }
  );
  await assertOk(response, 'removeUserFromGroup');
}

/**
 * Adds a user back to a group.
 * @param {string} groupId
 * @param {string} accountId
 */
export async function addUserToGroup(groupId, accountId) {
  const response = await requestJira(
    `/rest/api/3/group/user?groupId=${encodeURIComponent(groupId)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accountId }),
    }
  );
  await assertOk(response, 'addUserToGroup');
}

async function assertOk(response, context) {
  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new Error(`[${context}] HTTP ${response.status}: ${body}`);
  }
}
