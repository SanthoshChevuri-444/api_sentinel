import { promises as fs } from 'fs';
import path from 'path';
import * as yaml from 'js-yaml';
import SwaggerParser from '@apidevtools/swagger-parser';

/**
 * Parse and validate an uploaded OpenAPI/Swagger specification file (JSON or YAML).
 *
 * @param {string} filePath - Path to the temporary uploaded file.
 * @param {string} [originalName] - Original filename used to detect extension.
 * @returns {Promise<object>} Validated OpenAPI specification object.
 */
async function parseSpecification(filePath, originalName = '') {
  const raw = await fs.readFile(filePath, 'utf8');
  if (!raw.trim()) {
    throw new Error('Uploaded specification file is empty');
  }

  const ext = path.extname(originalName || filePath).toLowerCase();
  let parsed;

  if (ext === '.json') {
    parsed = JSON.parse(raw);
  } else if (ext === '.yaml' || ext === '.yml') {
    parsed = yaml.load(raw);
  } else {
    try {
      parsed = JSON.parse(raw);
    } catch {
      parsed = yaml.load(raw);
    }
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid specification format: expected a JSON or YAML object');
  }

  const validated = await SwaggerParser.validate(parsed);
  return validated;
}

export { parseSpecification };
