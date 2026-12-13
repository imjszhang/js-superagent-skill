import test from 'node:test';
import assert from 'node:assert/strict';
import { runtimeCompatibility, assertKnowledgeSchema, hostFactsCompatibility, isSupportedRuntimeVersion, supportedRuntimeVersions } from '../skills/js-superagent-skill/scripts/compatibility.mjs';

test('host-facts compatibility distinguishes unobserved, unavailable and supported public observations', () => {
  assert.deepEqual(hostFactsCompatibility(), { status: 'not-observed', supported: null, requiredVersion: 1 });
  assert.deepEqual(hostFactsCompatibility(null), { status: 'unavailable', supported: false, requiredVersion: 1 });
  assert.deepEqual(hostFactsCompatibility({ version: 1 }), { status: 'supported', supported: true, requiredVersion: 1, observedVersion: 1 });
  assert.equal(hostFactsCompatibility({ version: 1, futureOptionalField: true }).supported, true);
  for (const value of [{}, { version: 2 }, { version: '1' }, [{ version: 1 }], true]) {
    assert.equal(hostFactsCompatibility(value).status, 'unsupported');
    assert.equal(hostFactsCompatibility(value).supported, false);
  }
  assert.equal(hostFactsCompatibility({ version: 2 }).observedVersion, 2);
  assert.equal(hostFactsCompatibility({ version: '1' }).observedVersion, null);
  assert.equal(runtimeCompatibility('999.0.0').knowledge.supported, false, 'A public observation never widens the knowledge schema matrix');
});

test('knowledge compatibility pins package and schema together without granting material access', () => {
  for (const version of ['0.14.0-alpha.1', '0.14.0-alpha.2', '0.14.0-alpha.3', '0.14.0-alpha.4']) {
    assert.doesNotThrow(() => assertKnowledgeSchema(version, 14));
    assert.throws(() => assertKnowledgeSchema(version, 15), /inspect and upgrade separately/);
    assert.equal(runtimeCompatibility(version).materials, 'not-supported-by-this-adapter');
  }
  for (const version of ['0.15.0-alpha.0', '0.15.0-alpha.1', '0.15.0-alpha.2', '0.15.0-alpha.3', '0.15.0-alpha.4', '0.15.0-alpha.5', '0.15.0-alpha.6', '0.15.0-alpha.7', '0.15.0-alpha.10', '0.15.0-alpha.11', '0.15.0-alpha.12', '0.15.0-alpha.13', '0.15.0-alpha.14', '0.15.0-alpha.15', '0.15.0-alpha.16', '0.15.0-alpha.17', '0.15.0-alpha.18', '0.15.0-alpha.19', '0.15.0-alpha.20']) {
    for (const schema of [14, 15]) assert.doesNotThrow(() => assertKnowledgeSchema(version, schema));
    assert.equal(runtimeCompatibility(version).materials, 'check-public-capabilities');
    assert.throws(() => assertKnowledgeSchema(version, 13));
    assert.throws(() => assertKnowledgeSchema(version, 16));
  }
  for (const version of ['0.15.0-alpha.21', '0.15.0-alpha.22', '0.15.0-alpha.23']) {
    for (const schema of [14, 15]) assert.doesNotThrow(() => assertKnowledgeSchema(version, schema));
    assert.equal(runtimeCompatibility(version).materials, 'check-public-capabilities');
    assert.throws(() => assertKnowledgeSchema(version, 16));
  }
  for (const [version, schema] of [['0.15.0-alpha.24', 15], ['0.15.0-alpha.8', 15], ['0.14.0-alpha.0', 14], [undefined, 15]]) {
    assert.throws(() => assertKnowledgeSchema(version, schema));
  }
  for (const schema of [14, 15, 16]) assert.doesNotThrow(() => assertKnowledgeSchema('0.16.0-alpha.0', schema));
  assert.equal(runtimeCompatibility('0.16.0-alpha.0').materials, 'check-public-capabilities');
  assert.throws(() => assertKnowledgeSchema('0.16.0-alpha.0', 17));
  assert.throws(() => assertKnowledgeSchema('0.16.0-alpha.1', 16));
  for (const schema of [14, 15, 16, 17]) assert.doesNotThrow(() => assertKnowledgeSchema('0.17.0-alpha.0', schema));
  assert.equal(runtimeCompatibility('0.17.0-alpha.0').materials, 'check-public-capabilities');
  assert.throws(() => assertKnowledgeSchema('0.17.0-alpha.0', 18));
  assert.throws(() => assertKnowledgeSchema('0.17.0-alpha.1', 17));
  for (const exact of ['0.18.0-alpha.5', '0.18.0-alpha.6', '0.18.0-alpha.7']) {
    assert.ok(supportedRuntimeVersions.includes(exact), `Expected ${exact} in exact supportedRuntimeVersions`);
  }
  for (const version of ['0.18.0-alpha.0', '0.18.0-alpha.1', '0.18.0-alpha.2', '0.18.0-alpha.3', '0.18.0-alpha.4', '0.18.0-alpha.5', '0.18.0-alpha.6', '0.18.0-alpha.7', '0.18.0-rc.1', '0.18.0', '0.18.1']) {
    assert.equal(isSupportedRuntimeVersion(version), true);
    for (const schema of [14, 15, 16, 17, 18]) assert.doesNotThrow(() => assertKnowledgeSchema(version, schema));
    assert.equal(runtimeCompatibility(version).materials, 'check-public-capabilities');
    assert.throws(() => assertKnowledgeSchema(version, 19));
  }
  for (const rejected of ['0.19.0-alpha.0', '0.19.0', '0.18.0-0', '0.18.0-alpha..1', 'unknown']) {
    assert.equal(isSupportedRuntimeVersion(rejected), false);
    assert.equal(runtimeCompatibility(rejected).knowledge.supported, false);
    assert.throws(() => assertKnowledgeSchema(rejected, 18));
  }
});
