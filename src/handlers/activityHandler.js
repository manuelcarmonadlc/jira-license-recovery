import { log } from '../utils/logger';
import { updateUserActivity } from '../utils/storage';

/**
 * Triggered by Jira events (issue_created, issue_updated, comment_created, worklog_created).
 * Extracts the actor accountId from the event payload and updates their last-seen
 * timestamp in the activity ledger stored in Forge KVS.
 *
 * Event payload shape (Forge trigger):
 *   event.payload.issue.fields.creator / assignee / reporter
 *   event.accountId (not always present — extract from payload depending on event type)
 */
export async function activityHandler(event) {
  try {
    const accountId = extractAccountId(event);
    if (!accountId) {
      log.warn('activityHandler: no accountId found in event', { eventType: event.eventType });
      return;
    }

    await updateUserActivity(accountId, {
      lastSeen: new Date().toISOString(),
      eventType: event.eventType,
    });

    log.info('activityHandler: activity recorded', { accountId, eventType: event.eventType });
  } catch (err) {
    log.error('activityHandler: error processing event', { error: err.message });
  }
}

/**
 * Extracts the accountId of the user who triggered the event.
 * Different event types expose the actor in different fields.
 */
function extractAccountId(event) {
  // TODO: validate against real event payload shapes from each event type
  return (
    event?.payload?.issue?.fields?.creator?.accountId ||
    event?.payload?.comment?.author?.accountId ||
    event?.payload?.worklog?.author?.accountId ||
    null
  );
}
