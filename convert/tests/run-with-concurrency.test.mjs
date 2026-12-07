import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runWithConcurrency } from '../build/audio.js';

test('after a job fails, no new job starts, and the failure comes once running jobs have ended', async () => {
    const started = [];
    let running = 0;
    let runningWhenRejected = null;
    const work = runWithConcurrency([0, 1, 2, 3, 4, 5, 6, 7], 3, async item => {
        started.push(item);
        running++;
        try {
            await new Promise(resolve => setTimeout(resolve, item === 0 ? 5 : 30));
            if (item === 0) throw new Error('job 0 failed');
        } finally {
            running--;
        }
    });
    await assert.rejects(work.finally(() => { runningWhenRejected = running; }), /job 0 failed/);
    assert.equal(runningWhenRejected, 0);
    assert.deepEqual(started.sort(), [0, 1, 2]);
});
