// Creates one unique request id per review step. The bank service refuses to
// process the same id twice, which protects against double-submitted transfers.

import { useState } from 'react';
import { createId } from '../utils/ids.js';

export function useRequestId() {
  const [requestId, setRequestId] = useState(() => createId('req'));
  const renew = () => setRequestId(createId('req'));
  return [requestId, renew];
}
