'use strict';

const proxyquire = require('proxyquire');

module.exports.tests = {};

// a fresh copy of the module for each test, with a logger that records warnings
function load() {
  const warnings = [];
  const importVenues = proxyquire('../../util/importVenues', {
    'pelias-logger': { get: () => ({ warn: (msg) => warnings.push(msg) }) }
  });
  return { importVenues, warnings };
}

module.exports.tests.defaults = function(test, common) {
  test('venues are imported when nothing is set', function(t) {
    const { importVenues, warnings } = load();
    t.equal(importVenues({ import: [{ filename: 'a.pbf' }] }), true, 'default true');
    t.equal(importVenues(undefined), true, 'missing config');
    t.equal(warnings.length, 0, 'no warning');
    t.end();
  });
};

module.exports.tests.top_level = function(test, common) {
  test('the documented top-level setting is used', function(t) {
    const { importVenues, warnings } = load();
    t.equal(importVenues({ importVenues: false, import: [{ filename: 'a.pbf' }] }), false);
    t.equal(warnings.length, 0, 'no warning');
    t.end();
  });

  test('the top-level setting wins over a per-file value, with a warning', function(t) {
    const { importVenues, warnings } = load();
    const osm = { importVenues: false, import: [{ filename: 'a.pbf', importVenues: true }] };
    t.equal(importVenues(osm), false);
    t.equal(warnings.length, 1, 'one warning');
    t.ok(/ignored/.test(warnings[0]), 'says the per-file value is ignored');
    t.end();
  });
};

module.exports.tests.per_file_fallback = function(test, common) {
  test('the old per-file setting still works, with a deprecation warning', function(t) {
    const { importVenues, warnings } = load();
    const osm = { import: [{ filename: 'a.pbf', importVenues: false }] };
    t.equal(importVenues(osm), false);
    t.equal(importVenues(osm), false, 'same result when called again');
    t.equal(warnings.length, 1, 'warned once');
    t.ok(/deprecated/.test(warnings[0]), 'deprecation warning');
    t.end();
  });

  test('only the first entry is used, and the warning says so', function(t) {
    const { importVenues, warnings } = load();
    const osm = { import: [{ filename: 'a.pbf' }, { filename: 'b.pbf', importVenues: false }] };
    t.equal(importVenues(osm), true, 'first entry has no value, so the default applies');
    t.ok(/first import entry/.test(warnings[0]), 'warning mentions the first entry');
    t.end();
  });
};

module.exports.all = function(tape, common) {
  function test(name, testFunction) {
    return tape('importVenues: ' + name, testFunction);
  }
  for (var testCase in module.exports.tests) {
    module.exports.tests[testCase](test, common);
  }
};
