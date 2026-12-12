const test = require('node:test');
const assert = require('node:assert');
require('../src/content/video-detector.js');
const { selectActive } = globalThis.Reelo;
const c = (video, ratio, playing = 0, distance = 0) => ({ video, ratio, playing, distance });

test('nothing sufficiently visible', () => assert.equal(selectActive([c('a', 0.5, 1)], null), null));
test('playing beats more visible', () => assert.equal(selectActive([c('a', 1), c('b', 0.7, 1)], null), 'b'));
test('hysteresis keeps current', () => assert.equal(selectActive([c('a', 0.9), c('b', 0.95)], 'a'), 'a'));
test('clear winner replaces current', () => assert.equal(selectActive([c('a', 0.65), c('b', 1)], 'a'), 'b'));
