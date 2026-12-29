import * as assert from 'assert';
import * as vscode from 'vscode';

suite('Switch indentation', () => {
	suiteSetup(async () => {
		await vscode.extensions.getExtension('fujidana.vscode-igorpro')!.activate();
	});

	teardown(async () => {
		await vscode.commands.executeCommand('workbench.action.revertAndCloseActiveEditor');
	});

	for (const [line, spaces] of [
		['case 0:', 8],
		['CaSe "a:b": // label', 8],
		['DEFAULT:', 8],
		['caseValue = 1 // note:', 4],
		['case "unfinished:', 4],
	] as const) {
		test('Enter after ' + line, async () => {
			const document = await vscode.workspace.openTextDocument({
				language: 'igorpro',
				content: '    ' + line,
			});
			const editor = await vscode.window.showTextDocument(document);
			editor.options = { tabSize: 4, insertSpaces: true };
			const end = document.lineAt(0).range.end;
			editor.selection = new vscode.Selection(end, end);
			await vscode.commands.executeCommand('type', { text: '\n' });
			assert.strictEqual(document.lineAt(1).text, ' '.repeat(spaces));
		});
	}

	for (const [keyword, expectedIndent] of [
		['case 1:', '\t\t'],
		['default:', '\t\t'],
		['EndSwitch', '\t'],
	]) {
		test('Align ' + keyword + ' after a nested switch', async () => {
			const document = await vscode.workspace.openTextDocument({
				language: 'igorpro',
				content: [
					'Function example()', '\tswitch(a)', '\t\tcase 0:',
					'\t\t\tstrswitch(s)', '\t\t\t\tcase "A":', '\t\t\t\t\tbreak',
					'\t\t\tendswitch', '\t\t\tbreak', '\t\t\t' + keyword,
				].join('\n'),
			});
			await vscode.window.showTextDocument(document);
			const line = document.lineAt(document.lineCount - 1);
			const edits = await vscode.commands.executeCommand<vscode.TextEdit[]>(
				'vscode.executeFormatOnTypeProvider', document.uri, line.range.end,
				keyword.slice(-1), { tabSize: 4, insertSpaces: false }
			);
			assert.ok(edits?.length);
			const change = new vscode.WorkspaceEdit();
			change.set(document.uri, edits);
			await vscode.workspace.applyEdit(change);
			assert.strictEqual(document.lineAt(line.lineNumber).text, expectedIndent + keyword);
		});
	}
});
