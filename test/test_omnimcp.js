import assert from 'node:assert';

import { handleMcpRequest } from '../core/src/mcp/protocol.js';
import { globalMobileDriver } from '../core/src/tools/mobile/driver.js';
import { globalWorkspaceExplorer } from '../core/src/tools/workspace/explorer.js';
import { globalDesktopSystem } from '../core/src/tools/desktop/system.js';
import { globalMemoryMesh } from '../core/src/tools/memory/mesh.js';
import { LicenseVerifier } from '../ee/license/verifier.js';

console.log('Starting OmniMCP test suite...\n');

// 1. MCP JSON-RPC 2.0 Spec Compliance
const initRes = await handleMcpRequest({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} });
assert.strictEqual(initRes.result.serverInfo.name, 'OmniMCP');
assert.strictEqual(initRes.result.protocolVersion, '2024-11-05');

const listRes = await handleMcpRequest({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} });
assert.ok(listRes.result.tools.length >= 10);

// 2. Mobile Driver (Honest real-device check; fails explicitly when no device is connected)
const devices = globalMobileDriver.getDevices();
assert.ok(Array.isArray(devices));
if (devices.length === 0) {
  assert.throws(() => globalMobileDriver.tap(100, 200), /ADB executable|No authorized Android device/);
  assert.throws(() => globalMobileDriver.screenshot(), /ADB executable|No authorized Android device/);
}

// 3. Workspace Intelligence Toolpack
const tree = globalWorkspaceExplorer.getTree(process.cwd(), 1);
assert.ok(tree.length > 0);
const budget = globalWorkspaceExplorer.calculateTokenBudget('Hello world sample prompt for token testing', 128000);
assert.ok(budget.estimatedTokens > 0);
assert.strictEqual(budget.isWithinBudget, true);

// 4. Desktop OS System Telemetry
const sysInfo = globalDesktopSystem.getSystemInfo();
assert.ok(sysInfo.cpuCores > 0);
assert.ok(sysInfo.memory.totalGB > 0);

// 5. Persistent AI Agent Memory Mesh (Native SQLite)
const saveRes = globalMemoryMesh.save('test_user_goal', { goal: 'Ship clean OSS' }, 'strategy', 'agent_alpha', ['mcp']);
assert.strictEqual(saveRes.success, true);
const recallRes = globalMemoryMesh.recall('test_user_goal');
assert.strictEqual(recallRes.found, true);
assert.strictEqual(recallRes.value.goal, 'Ship clean OSS');
globalMemoryMesh.delete('test_user_goal');

// 6. MCP tools/call Dispatch
const callRes = await handleMcpRequest({
  jsonrpc: '2.0',
  id: 3,
  method: 'tools/call',
  params: { name: 'desktop_info', arguments: {} },
});
assert.strictEqual(callRes.result.content[0].type, 'text');
assert.ok(callRes.result.content[0].text.includes('cpuCores'));

// 7. Unknown tool returns MCP tool error cleanly
const errRes = await handleMcpRequest({
  jsonrpc: '2.0',
  id: 4,
  method: 'tools/call',
  params: { name: 'nonexistent_tool', arguments: {} },
});
assert.strictEqual(errRes.result.isError, true);

// 8. Enterprise License Verifier
const verifier = new LicenseVerifier('test-omni-secret');
const validKey = verifier.generateKey('AcmeAgents', 365, 'ENT');
const res = verifier.verifyKey(validKey);
assert.strictEqual(res.valid, true);
assert.strictEqual(res.organization, 'ACMEAGENTS');
assert.strictEqual(res.tier, 'ENTERPRISE');

console.log('ALL OMNIMCP TESTS PASSED!');
