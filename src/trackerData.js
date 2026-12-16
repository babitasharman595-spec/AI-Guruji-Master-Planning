const VALID_STATUSES = ['NOT STARTED', 'IN PROGRESS', 'COMPLETE', 'ERROR'];

const validDateOrNull = value =>
  value === null || (typeof value === 'string' && Number.isFinite(Date.parse(value)));

const validTask = task => Boolean(
  task &&
  typeof task.id === 'string' && task.id.trim() &&
  typeof task.title === 'string' && task.title.trim() &&
  VALID_STATUSES.includes(task.status) &&
  validDateOrNull(task.createdAt) && task.createdAt !== null &&
  validDateOrNull(task.startedAt) && validDateOrNull(task.endedAt) &&
  !(task.startedAt && task.endedAt) &&
  Number.isFinite(task.elapsedMs) && task.elapsedMs >= 0 &&
  (task.tags === undefined || (Array.isArray(task.tags) && task.tags.every(tag => typeof tag === 'string'))) &&
  Array.isArray(task.events) &&
  task.events.every(item => item && validDateOrNull(item.at) && item.at !== null && typeof item.text === 'string')
);

export function isValidStoredData(value) {
  return Boolean(
    value &&
    Array.isArray(value.tasks) &&
    value.tasks.every(validTask) &&
    new Set(value.tasks.map(task => task.id)).size === value.tasks.length &&
    value.tasks.filter(task => task.startedAt && !task.endedAt).length <= 1
  );
}

export function isValidBackup(value) {
  const legacy = Boolean(
    value &&
    value.app === 'AI Guruji Master Tracker' &&
    value.version === 1 &&
    isValidStoredData(value)
  );
  const exported = Boolean(
    value &&
    value.app === 'AI Guruji' &&
    value.key === 'ai-guruji-work-tracker-v1' &&
    isValidStoredData(value.data)
  );
  return legacy || exported;
}
