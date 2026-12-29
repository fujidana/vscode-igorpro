import * as vscode from 'vscode';

// Match through the colon, allowing a trailing comment and colons in strings.
export const switchLabel = /^\s*(?:case\s+(?:"(?:[^"\\]|\\.)*"|(?:[+-]\s*)?[\w.+-]+)|default)\s*:(?=\s*(?:\/\/|$))/i;
const switchEnd = /^\s*endswitch(?=\s*(?:\/\/|$))/i;

function findSwitchIndent(document: vscode.TextDocument, line: number): string | undefined {
	let depth = 0;
	for (let i = line - 1; i >= 0; i--) {
		const { text, firstNonWhitespaceCharacterIndex } = document.lineAt(i);
		if (/^\s*(?:(?:threadsafe|static|override)\s+)*(?:function|macro|proc|window|end(?:macro)?)\b/i.test(text)) {
			return;
		}
		if (switchEnd.test(text)) {
			depth++;
		} else if (/^\s*(?:str)?switch\s*\(/i.test(text)) {
			if (depth === 0) {
				return text.slice(0, firstNonWhitespaceCharacterIndex);
			}
			depth--;
		}
	}
}

// A decreaseIndentPattern would also outdent the first case. Align each label
// and endswitch with its own switch instead, skipping completed nested blocks.
export const switchIndentation: vscode.OnTypeFormattingEditProvider = {
	provideOnTypeFormattingEdits(document, position, ch, options) {
		const line = document.lineAt(position.line);
		const isLabel = ch === ':';
		const match = (isLabel ? switchLabel : switchEnd).exec(line.text);
		if (!match || match[0].length !== position.character) {
			return;
		}

		const autoIndent = vscode.workspace.getConfiguration('editor', document).get('autoIndent');
		if (autoIndent !== 'advanced' && autoIndent !== 'full') {
			return;
		}
		const base = findSwitchIndent(document, position.line);
		if (base === undefined) {
			return;
		}
		const indent = options.insertSpaces ? ' '.repeat(options.tabSize) : '\t';
		const target = isLabel ? base + indent : base;
		const current = line.text.slice(0, line.firstNonWhitespaceCharacterIndex);
		if (current !== target) {
			return [vscode.TextEdit.replace(new vscode.Range(position.line, 0, position.line, current.length), target)];
		}
	},
};
