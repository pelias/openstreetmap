'use strict';

const Joi = require('joi');

// Schema Configuration
// datapath: string (required)
// leveldbpath: string (required)
// import: array of objects containing filename (optional)
// importVenues: boolean (optional, defaults to true)
// download: array of objects containing sourceURL (optional)
// deduplicate: boolean (optional)
// parallelism: integer >= 1 (optional, defaults to 1)
module.exports = Joi.object().keys({
  imports: Joi.object().keys({
    openstreetmap: Joi.object().keys({
      datapath: Joi.string(),
      leveldbpath: Joi.string(),
      import: Joi.array().items(Joi.object().keys({
        filename: Joi.string(),
        importVenues: Joi.boolean().truthy('yes').falsy('no').insensitive(true)
      }).requiredKeys('filename').unknown(true)),
      download: Joi.array().items(Joi.object().keys({
        sourceURL: Joi.string()
      }).requiredKeys('sourceURL').unknown(true)),
      importVenues: Joi.boolean().truthy('yes').falsy('no').insensitive(true),
      deduplicate: Joi.boolean(),
      parallelism: Joi.number().integer().min(1).default(1),
      addressTags: Joi.array().items(Joi.string()),
      layers: Joi.object().pattern(
        Joi.string(),
        Joi.object().keys({
          tags: Joi.array().items(Joi.string())
        })
      )
    }).requiredKeys('datapath', 'leveldbpath', 'import').unknown(true)
  }).requiredKeys('openstreetmap').unknown(true)
}).requiredKeys('imports').unknown(true);
