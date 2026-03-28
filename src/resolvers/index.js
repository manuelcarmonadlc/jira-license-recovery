import Resolver from '@forge/resolver';
import { getGroups, getGroupMembers } from './groups';
import { getCandidates } from './candidates';
import { executeDeprovision, executeRestore } from './operations';
import { getConfig, saveConfig } from './config';
import { log } from '../utils/logger';

const resolver = new Resolver();

// --- Configuration ---
resolver.define('getConfig', async (req) => {
  log.info('resolver: getConfig');
  return getConfig();
});

resolver.define('saveConfig', async (req) => {
  log.info('resolver: saveConfig');
  return saveConfig(req.payload);
});

// --- Groups ---
resolver.define('getGroups', async (req) => {
  log.info('resolver: getGroups');
  return getGroups();
});

resolver.define('getGroupMembers', async (req) => {
  log.info('resolver: getGroupMembers', { groupId: req.payload.groupId });
  return getGroupMembers(req.payload.groupId);
});

// --- Candidates ---
resolver.define('getCandidates', async (req) => {
  log.info('resolver: getCandidates', { campaignId: req.payload?.campaignId });
  return getCandidates(req.payload);
});

// --- Operations ---
resolver.define('executeDeprovision', async (req) => {
  log.info('resolver: executeDeprovision', { accountIds: req.payload.accountIds });
  return executeDeprovision(req.payload);
});

resolver.define('executeRestore', async (req) => {
  log.info('resolver: executeRestore', { operationId: req.payload.operationId });
  return executeRestore(req.payload);
});

export const handler = resolver.getDefinitions();
