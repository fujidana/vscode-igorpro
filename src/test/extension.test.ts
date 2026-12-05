import * as assert from 'assert';

// You can import and use all API from the 'vscode' module
// as well as import your extension to test it
import * as vscode from 'vscode';
import { languageConfiguration } from '../extension';

suite('Extension Test Suite', () => {
	vscode.window.showInformationMessage('Start all tests.');

	test('Sample test', () => {
		assert.strictEqual(-1, [1, 2, 3].indexOf(5));
		assert.strictEqual(-1, [1, 2, 3].indexOf(0));
	});

	test('Indentation rules for switch/strswitch case and default', () => {
		const increase = languageConfiguration.indentationRules?.increaseIndentPattern;
		assert.ok(increase instanceof RegExp);
		assert.strictEqual(increase.test('switch(a)'), true);
		assert.strictEqual(increase.test('strswitch(s)'), true);
		assert.strictEqual(increase.test('    case 0:'), true);
		assert.strictEqual(increase.test('    case "hello":'), true);
		assert.strictEqual(increase.test('    Case 1 :'), true);
		assert.strictEqual(increase.test('    default:'), true);
		assert.strictEqual(increase.test('    DEFAULT :'), true);
		assert.strictEqual(increase.test('    defaultValue = 1'), false);
		assert.strictEqual(increase.test('    caseVar = 1'), false);
	});
});
