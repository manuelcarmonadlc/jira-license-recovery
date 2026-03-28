import { getJiraGroups, getGroupMembers as fetchMembers } from '../utils/jiraApi';

/**
 * Returns all discoverable Jira groups (accessType=user).
 * Used in configuration UI for the admin to select managed groups.
 */
export async function getGroups() {
  return getJiraGroups();
}

/**
 * Returns members of a specific group.
 * Used in configuration UI and candidate detection.
 */
export async function getGroupMembers(groupId) {
  return fetchMembers(groupId);
}
