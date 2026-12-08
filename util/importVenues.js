'use strict';

const logger = require('pelias-logger').get('openstreetmap');

let warned = false;

/**
 * Whether venue records should be imported.
 *
 * The documented setting is `imports.openstreetmap.importVenues`. Older
 * configs set `importVenues` on the first entry of `imports.openstreetmap.import`,
 * so that location is still read when the documented one is not set, with a
 * warning. A single value applies to every import file.
 *
 * @param {Object} osm - the `imports.openstreetmap` section of pelias.json
 * @returns {boolean}
 */
function importVenues(osm) {
  osm = osm || {};
  const entries = Array.isArray(osm.import) ? osm.import : [];
  const perFile = entries.filter((entry) => entry && entry.importVenues !== undefined);

  let value;
  let message;
  if (osm.importVenues !== undefined) {
    value = osm.importVenues;
    if (perFile.length) {
      message = 'imports.openstreetmap.import[].importVenues is ignored, ' +
        'imports.openstreetmap.importVenues is used instead';
    }
  } else if (perFile.length) {
    value = entries[0] && entries[0].importVenues;
    message = 'imports.openstreetmap.import[].importVenues is deprecated, ' +
      'please set imports.openstreetmap.importVenues instead';
    if (perFile.some((entry) => entry !== entries[0])) {
      message += ' (only the value on the first import entry is used)';
    }
  }

  if (message && !warned) {
    warned = true;
    logger.warn(message);
  }

  return value !== false;
}

module.exports = importVenues;
